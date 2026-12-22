import type { HandFrame } from './types'

type HandOptions = { x?: number; y?: number; ratio?: number; fist?: boolean }

/** Test helper: a 640×480 frame with the index knuckle (point 5) at (x, y), 0..1 of the video. */
export function hand({ x = 0.5, y = 0.5, ratio = 0.8, fist = false }: HandOptions = {}): HandFrame {
  const px = x * 640
  const py = y * 480
  const at = (dx: number, dy: number) => ({ x: px + dx, y: py + dy })
  const points = Array.from({ length: 21 }, () => at(0, 0))
  points[0] = at(0, 100) // wrist; distance to point 9 (hand size) is 100
  for (const pip of [6, 10, 14, 18]) points[pip] = at(0, -40)
  for (const tip of [8, 12, 16, 20]) points[tip] = at(0, fist ? 30 : -80)
  points[4] = { x: points[8].x + ratio * 100, y: points[8].y }
  return { points, width: 640, height: 480 }
}
export const open = (o: HandOptions = {}) => hand({ ratio: 0.8, ...o })
export const pinch = (o: HandOptions = {}) => hand({ ratio: 0.1, ...o })
export const fist = (o: HandOptions = {}) => hand({ ratio: 0.1, fist: true, ...o })
