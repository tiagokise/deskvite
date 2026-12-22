import type { HandFrame, Point } from './types'

/** Part of the camera image that covers the whole screen, so the edges are reachable. */
const ACTIVE_MIN = 0.2
const ACTIVE_SIZE = 0.6
const SMOOTHING = 0.35
/** Thumb–index distance relative to the hand size. Two limits avoid flicker. */
const PINCH_START = 0.25
const PINCH_END = 0.4
/** Vertical movement (fraction of the video height) that turns a pinch into scrolling. */
const SCROLL_START = 0.04
const FIST_HOLD_MS = 1000
/** The model drops a hand for a frame or two now and then; keep the gesture meanwhile. */
const LOST_GRACE_MS = 200

const WRIST = 0
const THUMB_TIP = 4
const INDEX_KNUCKLE = 5
const INDEX_TIP = 8
const MIDDLE_KNUCKLE = 9
const FINGERS = [
  { tip: 8, middle: 6 },
  { tip: 12, middle: 10 },
  { tip: 16, middle: 14 },
  { tip: 20, middle: 18 },
]

export type GestureAction =
  | { type: 'click' }
  /** Fraction of the screen height; positive moves the content down the page. */
  | { type: 'scroll'; dy: number }
  | { type: 'close' }

export type GestureOutput = {
  /** 0..1 of the screen; null hides the cursor. */
  cursor: Point | null
  pinching: boolean
  /** 0..1 of the time needed to close the window. */
  fistProgress: number
  action: GestureAction | null
}

type Pinch = { startY: number; lastY: number; scrolling: boolean }

export type GestureState = {
  cursor: Point | null
  lastSeen: number
  /** A pinch only counts after the fingers were seen apart. */
  armed: boolean
  pinch: Pinch | null
  fist: { since: number; fired: boolean } | null
}

export const initialGestureState = (): GestureState => ({
  cursor: null,
  lastSeen: 0,
  armed: false,
  pinch: null,
  fist: null,
})

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const toScreen = (n: number) => clamp01((n - ACTIVE_MIN) / ACTIVE_SIZE)

const isFist = (p: Point[]) =>
  FINGERS.every(({ tip, middle }) => distance(p[tip], p[WRIST]) < distance(p[middle], p[WRIST]))

const pinchRatio = (p: Point[]) =>
  distance(p[THUMB_TIP], p[INDEX_TIP]) / distance(p[WRIST], p[MIDDLE_KNUCKLE])

function moveCursor(from: Point | null, { points, width, height }: HandFrame): Point {
  const knuckle = points[INDEX_KNUCKLE]
  const to = { x: toScreen(knuckle.x / width), y: toScreen(knuckle.y / height) }
  if (!from) return to
  return { x: from.x + (to.x - from.x) * SMOOTHING, y: from.y + (to.y - from.y) * SMOOTHING }
}

function output(state: GestureState, now: number, action: GestureAction | null = null) {
  const { cursor, pinch, fist } = state
  const fistProgress = fist && !fist.fired ? clamp01((now - fist.since) / FIST_HOLD_MS) : 0
  return { state, output: { cursor, pinching: !!pinch, fistProgress, action } }
}

/** Turns one camera frame into a cursor position and at most one action. */
export function stepGesture(
  state: GestureState,
  frame: HandFrame | null,
  now: number
): { state: GestureState; output: GestureOutput } {
  if (!frame) {
    return output(now - state.lastSeen > LOST_GRACE_MS ? initialGestureState() : state, now)
  }
  const { points, height } = frame
  const seen = { ...state, lastSeen: now }

  if (isFist(points)) {
    const fist = state.fist ?? { since: now, fired: false }
    const fires = !fist.fired && now - fist.since >= FIST_HOLD_MS
    const cursor = moveCursor(state.cursor, frame)
    const next = { ...seen, cursor, armed: false, pinch: null, fist: { ...fist, fired: fist.fired || fires } }
    return output(next, now, fires ? { type: 'close' } : null)
  }

  const ratio = pinchRatio(points)
  const y = points[INDEX_KNUCKLE].y / height

  if (state.pinch) {
    // The cursor stays put for the whole pinch, release included, so the click lands on target.
    if (ratio > PINCH_END) {
      return output({ ...seen, pinch: null }, now, state.pinch.scrolling ? null : { type: 'click' })
    }
    const { startY, lastY } = state.pinch
    const scrolling = state.pinch.scrolling || Math.abs(startY - y) > SCROLL_START
    const dy = (lastY - y) / ACTIVE_SIZE
    const next = { ...seen, pinch: { startY, lastY: y, scrolling } }
    return output(next, now, scrolling && dy !== 0 ? { type: 'scroll', dy } : null)
  }

  const armed = state.armed || ratio > PINCH_END
  const pinch = armed && ratio < PINCH_START ? { startY: y, lastY: y, scrolling: false } : null
  // Freeze from the first pinch frame: closing the fingers already nudges the hand.
  const cursor = pinch && state.cursor ? state.cursor : moveCursor(state.cursor, frame)
  return output({ ...seen, cursor, armed, pinch, fist: null }, now)
}
