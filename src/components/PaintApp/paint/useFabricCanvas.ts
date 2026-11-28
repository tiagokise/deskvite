import { RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, PencilBrush } from 'fabric'
import { createHistory } from './history'
import { shortcutAction } from './shortcuts'
import { deleteSelected } from './insert'
import { PAGE_SIZES, PageSizeId, fitScale } from './pageSizes'

export type Tool = 'select' | 'brush' | 'eraser'

export type PaintApi = {
  tool: Tool
  setTool(t: Tool): void
  color: string
  setColor(c: string): void
  brushWidth: number
  setBrushWidth(w: number): void
  canUndo: boolean
  canRedo: boolean
  undo(): void
  redo(): void
  clear(): void
  save(): void
  pageSize: PageSizeId
  setPageSize(id: PageSizeId): void
  getCanvas(): Canvas | null
  /** Records the current canvas state in the undo history. */
  commit(): void
}

const PAGE_BACKGROUND = '#ffffff'

const downloadDataUrl = (dataUrl: string, fileName: string) => {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = fileName
  link.click()
}

/**
 * Owns the Fabric canvas mounted inside `stageRef`. The <canvas> element is created
 * imperatively so React StrictMode's double mount never re-initializes the same element.
 */
export function useFabricCanvas(stageRef: RefObject<HTMLDivElement>, active: boolean): PaintApi {
  const canvasRef = useRef<Canvas | null>(null)
  const historyRef = useRef(createHistory(30))
  const restoringRef = useRef(false)
  const pageSizeRef = useRef<PageSizeId>('fit')

  const [tool, setTool] = useState<Tool>('brush')
  const [color, setColor] = useState('#000000')
  const [brushWidth, setBrushWidth] = useState(6)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [pageSize, setPageSizeState] = useState<PageSizeId>('fit')

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyRef.current.canUndo())
    setCanRedo(historyRef.current.canRedo())
  }, [])

  // Single place that defines the snapshot format.
  const serialize = useCallback(
    (canvas: Canvas) => JSON.stringify({ pageSize: pageSizeRef.current, canvas: canvas.toJSON() }),
    []
  )

  /**
   * "fit": the canvas is exactly the stage size. Fixed page: the backstore has the real
   * page size and the CSS size is scaled down to fit the stage (Fabric maps pointers).
   */
  const applyLayout = useCallback(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage) return
    const container = { width: stage.clientWidth, height: stage.clientHeight }
    if (container.width <= 0 || container.height <= 0) return // hidden window
    const page = PAGE_SIZES.find((p) => p.id === pageSizeRef.current)
    if (!page?.width || !page.height) {
      canvas.setDimensions(container)
    } else {
      const scale = fitScale({ width: page.width, height: page.height }, container)
      canvas.setDimensions({ width: page.width, height: page.height }, { backstoreOnly: true })
      canvas.setDimensions({ width: `${page.width * scale}px`, height: `${page.height * scale}px` }, { cssOnly: true })
    }
    canvas.requestRenderAll()
  }, [stageRef])

  const changePageSize = useCallback((id: PageSizeId) => {
    pageSizeRef.current = id
    setPageSizeState(id)
    applyLayout()
  }, [applyLayout])

  const commit = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || restoringRef.current) return
    historyRef.current.push(serialize(canvas))
    syncHistoryFlags()
  }, [serialize, syncHistoryFlags])

  const restore = useCallback(async (snapshot: string | null) => {
    const canvas = canvasRef.current
    if (!canvas || snapshot === null) return
    restoringRef.current = true
    try {
      const { canvas: json, pageSize: savedSize } = JSON.parse(snapshot)
      if (savedSize && savedSize !== pageSizeRef.current) changePageSize(savedSize)
      await canvas.loadFromJSON(json)
      canvas.requestRenderAll()
    } finally {
      restoringRef.current = false
      syncHistoryFlags()
    }
  }, [syncHistoryFlags, changePageSize])

  const undo = useCallback(() => { void restore(historyRef.current.undo()) }, [restore])
  const redo = useCallback(() => { void restore(historyRef.current.redo()) }, [restore])

  // Create / dispose the canvas.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const host = document.createElement('div')
    const el = document.createElement('canvas')
    host.appendChild(el)
    stage.appendChild(host)

    const canvas = new Canvas(el, {
      backgroundColor: PAGE_BACKGROUND,
      isDrawingMode: true,
      width: stage.clientWidth || 300,
      height: stage.clientHeight || 150,
    })
    canvas.freeDrawingBrush = new PencilBrush(canvas)
    canvasRef.current = canvas
    historyRef.current.reset(serialize(canvas))
    syncHistoryFlags()

    canvas.on('path:created', commit)
    canvas.on('object:modified', commit)

    const observer = new ResizeObserver(applyLayout)
    observer.observe(stage)

    return () => {
      observer.disconnect()
      canvasRef.current = null
      void canvas.dispose()
      host.remove()
    }
  }, [stageRef, serialize, commit, syncHistoryFlags, applyLayout])

  // Tool, color and width → brush settings.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.isDrawingMode = tool !== 'select'
    const brush = canvas.freeDrawingBrush
    if (brush) {
      brush.color = tool === 'eraser' ? PAGE_BACKGROUND : color
      brush.width = brushWidth
    }
    if (tool !== 'select') canvas.discardActiveObject()
    canvas.requestRenderAll()
  }, [tool, color, brushWidth])

  // Keyboard shortcuts while the app is open.
  useEffect(() => {
    if (!active) return
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const activeObject = canvasRef.current?.getActiveObject() as { isEditing?: boolean } | undefined
      const action = shortcutAction(e, {
        isEditingText: !!activeObject?.isEditing,
        targetIsInput: !!target && ['INPUT', 'TEXTAREA'].includes(target.tagName),
      })
      if (action === 'undo') { e.preventDefault(); undo() }
      if (action === 'redo') { e.preventDefault(); redo() }
      if (action === 'delete') {
        const canvas = canvasRef.current
        if (canvas && deleteSelected(canvas)) { e.preventDefault(); commit() }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active, undo, redo, commit])

  const clear = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.remove(...canvas.getObjects())
    canvas.backgroundColor = PAGE_BACKGROUND
    canvas.requestRenderAll()
    commit()
  }, [commit])

  const save = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.discardActiveObject()
    canvas.renderAll()
    downloadDataUrl(canvas.toDataURL({ format: 'png', multiplier: 1 }), 'desenho.png')
  }, [])

  const setPageSize = useCallback((id: PageSizeId) => {
    if (id === pageSizeRef.current) return
    changePageSize(id)
    commit()
  }, [changePageSize, commit])

  const getCanvas = useCallback(() => canvasRef.current, [])

  return { tool, setTool, color, setColor, brushWidth, setBrushWidth, canUndo, canRedo, undo, redo, clear, save, pageSize, setPageSize, getCanvas, commit }
}
