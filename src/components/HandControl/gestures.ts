import type { HandFrame, Point } from './types'

/** Part of the camera image that covers the whole screen, so the edges are reachable. */
const ACTIVE_X = { min: 0.15, size: 0.7 }
const ACTIVE_Y = { min: 0.2, size: 0.6 }
/**
 * Cursor smoothing (One Euro filter): heavy while the hand is still, so tremor disappears, and
 * light while it moves, so the cursor keeps up. Raise MIN_CUTOFF for less lag, lower it for calm.
 */
const MIN_CUTOFF_HZ = 0.3
const SPEED_CUTOFF_HZ = 6
const SPEED_SMOOTHING_HZ = 1
/** Thumb–index distance relative to the hand size. A relaxed open hand is about 0.46. */
const PINCH_START = 0.3
const PINCH_END = 0.38
/** Vertical movement (fraction of the video height) that turns a pinch into scrolling. */
const SCROLL_START = 0.04
const FIST_HOLD_MS = 1000
/** The model misreads single frames: a pose has to last this long to count, or to be over. */
const RELEASE_MS = 60
const ARM_MS = 120
const FIST_CONFIRM_MS = 100
const FIST_GAP_MS = 100
/** It also drops the hand for a frame or two; keep the gesture meanwhile. */
const LOST_GRACE_MS = 200
/** A longer pause than this (busy page) says nothing about what the hand did meanwhile. */
const STALL_MS = 500

const WRIST = 0
const THUMB_TIP = 4
const INDEX_KNUCKLE = 5
const INDEX_TIP = 8
const MIDDLE_KNUCKLE = 9
const KNUCKLES = [5, 9, 13, 17]
const OTHER_FINGERS = [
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

export type GestureState = {
  cursor: Point | null
  /** Smoothed cursor speed, in screens per second. */
  velocity: Point
  /** Time of the last frame with a hand; null before the first one. */
  lastSeen: number | null
  /** Since when thumb and index are apart. */
  apartSince: number | null
  /** A pinch only counts after the fingers were seen apart. */
  armed: boolean
  pinch: { startY: number; lastY: number; scrolling: boolean } | null
  fist: { since: number; lastSeen: number; fired: boolean } | null
}

export const initialGestureState = (): GestureState => ({
  cursor: null,
  velocity: { x: 0, y: 0 },
  lastSeen: null,
  apartSince: null,
  armed: false,
  pinch: null,
  fist: null,
})

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/**
 * The index decides between fist and pinch: in a pinch it is bent too, but its tip stays beyond
 * the knuckle; in a fist it folds back towards the wrist.
 */
const isFist = (p: Point[]) =>
  distance(p[INDEX_TIP], p[WRIST]) < distance(p[INDEX_KNUCKLE], p[WRIST]) &&
  OTHER_FINGERS.every(({ tip, middle }) => distance(p[tip], p[WRIST]) < distance(p[middle], p[WRIST]))

const pinchRatio = (p: Point[]) =>
  distance(p[THUMB_TIP], p[INDEX_TIP]) / distance(p[WRIST], p[MIDDLE_KNUCKLE])

/** Center of the knuckles, 0..1 of the video: steadier than one point, and pinching barely moves it. */
function palm({ points, width, height }: HandFrame): Point {
  const sum = KNUCKLES.reduce((acc, i) => ({ x: acc.x + points[i].x, y: acc.y + points[i].y }), { x: 0, y: 0 })
  return { x: sum.x / KNUCKLES.length / width, y: sum.y / KNUCKLES.length / height }
}

/** Low-pass weight of a new sample for a cutoff frequency. */
const weight = (cutoffHz: number, seconds: number) => 1 / (1 + 1 / (2 * Math.PI * cutoffHz * seconds))

function moveCursor(state: GestureState, at: Point, now: number): Pick<GestureState, 'cursor' | 'velocity'> {
  const to = {
    x: clamp01((at.x - ACTIVE_X.min) / ACTIVE_X.size),
    y: clamp01((at.y - ACTIVE_Y.min) / ACTIVE_Y.size),
  }
  const { cursor: from, velocity, lastSeen } = state
  if (!from || lastSeen === null) return { cursor: to, velocity: { x: 0, y: 0 } }
  const seconds = Math.max(now - lastSeen, 1) / 1000
  const speedWeight = weight(SPEED_SMOOTHING_HZ, seconds)
  const next = {
    x: velocity.x + ((to.x - from.x) / seconds - velocity.x) * speedWeight,
    y: velocity.y + ((to.y - from.y) / seconds - velocity.y) * speedWeight,
  }
  // One weight for both axes, so diagonal movement stays straight.
  const w = weight(MIN_CUTOFF_HZ + SPEED_CUTOFF_HZ * Math.hypot(next.x, next.y), seconds)
  return { cursor: { x: from.x + (to.x - from.x) * w, y: from.y + (to.y - from.y) * w }, velocity: next }
}

function result(state: GestureState, now: number, action: GestureAction | null = null) {
  const { cursor, pinch, fist } = state
  const counting = fist && !fist.fired && fist.lastSeen - fist.since >= FIST_CONFIRM_MS
  const fistProgress = counting ? clamp01((now - fist.since) / FIST_HOLD_MS) : 0
  return { state, output: { cursor, pinching: !!pinch, fistProgress, action } }
}

/** Turns one camera frame into a cursor position and at most one action. */
export function stepGesture(
  previous: GestureState,
  frame: HandFrame | null,
  now: number
): { state: GestureState; output: GestureOutput } {
  const gap = previous.lastSeen === null ? 0 : now - previous.lastSeen
  if (!frame) return result(gap > LOST_GRACE_MS ? initialGestureState() : previous, now)

  const state = gap > STALL_MS ? initialGestureState() : previous
  const { points } = frame
  const at = palm(frame)
  const base: GestureState = { ...state, lastSeen: now }

  const fistSeen = isFist(points)
  let fist = state.fist
  if (fistSeen) fist = { since: fist?.since ?? now, lastSeen: now, fired: fist?.fired ?? false }
  else if (fist && now - fist.lastSeen > FIST_GAP_MS) fist = null

  if (fist && fist.lastSeen - fist.since >= FIST_CONFIRM_MS) {
    const fires = fistSeen && !fist.fired && now - fist.since >= FIST_HOLD_MS
    const next: GestureState = {
      ...base,
      ...moveCursor(state, at, now),
      apartSince: null,
      armed: false,
      pinch: null,
      fist: { ...fist, fired: fist.fired || fires },
    }
    return result(next, now, fires ? { type: 'close' } : null)
  }
  // Maybe a fist, maybe one bad frame: wait, and don't count it as fingers apart.
  if (fistSeen) return result({ ...base, apartSince: null, fist }, now)

  const ratio = pinchRatio(points)
  const apartSince = ratio > PINCH_END ? state.apartSince ?? now : null
  const apartFor = apartSince === null ? -1 : now - apartSince

  if (state.pinch) {
    // The cursor stays put for the whole pinch, release included, so the click lands on target.
    if (apartFor >= RELEASE_MS) {
      const action: GestureAction | null = state.pinch.scrolling ? null : { type: 'click' }
      return result({ ...base, velocity: { x: 0, y: 0 }, apartSince, pinch: null, fist }, now, action)
    }
    if (apartSince !== null) return result({ ...base, apartSince, fist }, now)
    const { startY, lastY } = state.pinch
    const scrolling = state.pinch.scrolling || Math.abs(startY - at.y) > SCROLL_START
    const dy = (lastY - at.y) / ACTIVE_Y.size
    const next = { ...base, apartSince, pinch: { startY, lastY: at.y, scrolling }, fist }
    return result(next, now, scrolling && dy !== 0 ? { type: 'scroll', dy } : null)
  }

  const armed = state.armed || apartFor >= ARM_MS
  if (armed && ratio < PINCH_START) {
    // Freeze from the first pinch frame: closing the fingers already nudges the hand.
    return result({ ...base, apartSince, armed, pinch: { startY: at.y, lastY: at.y, scrolling: false }, fist }, now)
  }
  return result({ ...base, ...moveCursor(state, at, now), apartSince, armed, fist }, now)
}
