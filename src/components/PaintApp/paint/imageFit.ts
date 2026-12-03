type Size = { width: number; height: number }

/** Scale (≤ 1) so the image fits within `ratio` of the page. Never upscales. */
export function fitImageScale(img: Size, page: Size, ratio = 0.6): number {
  const scale = Math.min(1, (ratio * page.width) / img.width, (ratio * page.height) / img.height)
  return Number.isFinite(scale) && scale > 0 ? scale : 1
}

export const isImageFile = (file: { type: string }): boolean => file.type.startsWith('image/')

/**
 * Size to re-encode an uploaded photo at: 2× its displayed size (crisp when enlarged a bit),
 * never larger than the page or the original. `displayScale` is the scale to apply afterwards.
 */
export function encodeTarget(img: Size, page: Size, ratio = 0.6): Size & { displayScale: number } {
  const fit = fitImageScale(img, page, ratio)
  const encode = Math.min(1, fit * 2, page.width / img.width, page.height / img.height)
  return {
    width: Math.round(img.width * encode),
    height: Math.round(img.height * encode),
    displayScale: fit / encode,
  }
}
