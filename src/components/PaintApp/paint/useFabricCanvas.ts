import { RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, PencilBrush } from 'fabric'
import { createHistory } from './history'
import { shortcutAction } from './shortcuts'
import { deleteSelected } from './insert'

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

  const [tool, setTool] = useState<Tool>('brush')
  const [color, setColor] = useState('#000000')
  const [brushWidth, setBrushWidth] = useState(6)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyRef.current.canUndo())
    setCanRedo(historyRef.current.canRedo())
  }, [])

  // Single place that defines the snapshot format (extended later with page size).
  const serialize = useCallback((canvas: Canvas) => JSON.stringify({ canvas: canvas.toJSON() }), [])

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
      const { canvas: json } = JSON.parse(snapshot)
      await canvas.loadFromJSON(json)
      canvas.requestRenderAll()
    } finally {
      restoringRef.current = false
      syncHistoryFlags()
    }
  }, [syncHistoryFlags])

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

    const observer = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = stage
      if (clientWidth > 0 && clientHeight > 0) canvas.setDimensions({ width: clientWidth, height: clientHeight })
    })
    observer.observe(stage)

    return () => {
      observer.disconnect()
      canvasRef.current = null
      void canvas.dispose()
      host.remove()
    }
  }, [stageRef, serialize, commit, syncHistoryFlags])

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

  const getCanvas = useCallback(() => canvasRef.current, [])

  return { tool, setTool, color, setColor, brushWidth, setBrushWidth, canUndo, canRedo, undo, redo, clear, save, getCanvas, commit }
}
