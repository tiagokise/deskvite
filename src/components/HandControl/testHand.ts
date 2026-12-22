import type { HandFrame } from './types'

type HandOptions = {
  x?: number
  y?: number
  ratio?: number
  /** Which fingers are folded. "pinch" is a pinch with the other three folded too. */
  folded?: 'none' | 'all' | 'pinch'
}

/**
 * Test helper: a 640×480 frame with the knuckles at (x, y), 0..1 of the video. Proportions follow
 * real photos run through the model: index tip ÷ knuckle distance to the wrist is 0.85 in a fist
 * and 1.26 in a pinch, where the index is already bent past its middle joint.
 */
export function hand({ x = 0.5, y = 0.5, ratio = 0.8, folded = 'none' }: HandOptions = {}): HandFrame {
  const px = x * 640
  const py = y * 480
  const at = (dx: number, dy: number) => ({ x: px + dx, y: py + dy })
  const points = Array.from({ length: 21 }, () => at(0, 0))
  points[0] = at(0, 100) // wrist; distance to the knuckles (hand size) is 100
  for (const pip of [6, 10, 14, 18]) points[pip] = at(0, -40)
  for (const tip of [12, 16, 20]) points[tip] = at(0, folded === 'none' ? -80 : 20)
  points[8] = at(0, { none: -80, all: 15, pinch: -26 }[folded])
  points[4] = { x: points[8].x + ratio * 100, y: points[8].y }
  return { points, width: 640, height: 480 }
}
export const open = (o: HandOptions = {}) => hand({ ratio: 0.8, ...o })
export const pinch = (o: HandOptions = {}) => hand({ ratio: 0.1, ...o })
export const fist = (o: HandOptions = {}) => hand({ ratio: 0.2, folded: 'all', ...o })
