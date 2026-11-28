import { Canvas, Circle, FabricImage, FabricObject, IText, Line, Rect } from 'fabric'
import { fitImageScale, isImageFile } from './imageFit'

export type ShapeKind = 'rect' | 'circle' | 'line'

export const EMOJIS = ['😀', '😂', '😍', '😎', '🥳', '🤩', '👍', '❤️', '⭐', '🔥', '🎉', '🌈']

const place = <T extends FabricObject>(canvas: Canvas, obj: T): T => {
  canvas.add(obj)
  canvas.centerObject(obj)
  obj.setCoords()
  canvas.setActiveObject(obj)
  canvas.requestRenderAll()
  return obj
}

export function addText(canvas: Canvas, color: string): IText {
  const text = place(canvas, new IText('Digite aqui', { fontSize: 48, fill: color, fontFamily: 'Roboto, sans-serif' }))
  text.enterEditing()
  text.selectAll()
  return text
}

export function addShape(canvas: Canvas, kind: ShapeKind, color: string): FabricObject {
  const shape =
    kind === 'rect' ? new Rect({ width: 200, height: 140, fill: color })
    : kind === 'circle' ? new Circle({ radius: 80, fill: color })
    : new Line([0, 0, 240, 0], { stroke: color, strokeWidth: 6 })
  return place(canvas, shape)
}

export function addEmoji(canvas: Canvas, emoji: string): IText {
  return place(canvas, new IText(emoji, { fontSize: 96 }))
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

/** Inserts an image picked by the visitor. The file never leaves the browser. Returns null for non-images. */
export async function addImageFromFile(canvas: Canvas, file: File): Promise<FabricImage | null> {
  if (!isImageFile(file)) return null
  try {
    const image = await FabricImage.fromURL(await readAsDataUrl(file))
    image.scale(fitImageScale({ width: image.width, height: image.height }, { width: canvas.width, height: canvas.height }))
    return place(canvas, image)
  } catch {
    return null // unreadable / corrupt image
  }
}

/** Removes every selected object. Returns false when nothing was selected. */
export function deleteSelected(canvas: Canvas): boolean {
  const selected = canvas.getActiveObjects()
  if (!selected.length) return false
  canvas.discardActiveObject()
  canvas.remove(...selected)
  canvas.requestRenderAll()
  return true
}
