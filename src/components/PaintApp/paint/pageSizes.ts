export type PageSizeId = 'fit' | 'square' | 'landscape' | 'portrait' | 'a4-portrait' | 'a4-landscape'

export type PageSize = { id: PageSizeId; label: string; width?: number; height?: number }

export const PAGE_SIZES: PageSize[] = [
  { id: 'fit', label: 'Ajustar à janela' },
  { id: 'square', label: 'Quadrado', width: 1080, height: 1080 },
  { id: 'landscape', label: 'Paisagem 16:9', width: 1920, height: 1080 },
  { id: 'portrait', label: 'Retrato 9:16', width: 1080, height: 1920 },
  { id: 'a4-portrait', label: 'A4 retrato', width: 1240, height: 1754 },
  { id: 'a4-landscape', label: 'A4 paisagem', width: 1754, height: 1240 },
]

type Size = { width: number; height: number }

/** Largest scale (≤ 1) that fits `page` inside `container` minus `padding` on each side. */
export function fitScale(page: Size, container: Size, padding = 16): number {
  const scale = Math.min(1, (container.width - 2 * padding) / page.width, (container.height - 2 * padding) / page.height)
  return Number.isFinite(scale) && scale > 0 ? scale : 1
}
