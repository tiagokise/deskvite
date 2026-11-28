type Size = { width: number; height: number }

/** Scale (≤ 1) so the image fits within `ratio` of the page. Never upscales. */
export function fitImageScale(img: Size, page: Size, ratio = 0.6): number {
  const scale = Math.min(1, (ratio * page.width) / img.width, (ratio * page.height) / img.height)
  return Number.isFinite(scale) && scale > 0 ? scale : 1
}

export const isImageFile = (file: { type: string }): boolean => file.type.startsWith('image/')
