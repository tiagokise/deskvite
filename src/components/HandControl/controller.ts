import { initialGestureState, stepGesture, type GestureOutput } from './gestures'
import type { HandDetector } from './types'

export type HandError = 'denied' | 'no-camera' | 'busy' | 'load-failed' | 'disconnected'

export type HandStatus =
  | { kind: 'off' }
  | { kind: 'loading' }
  | { kind: 'searching' }
  | { kind: 'tracking' }
  | { kind: 'error'; error: HandError }

export type ControllerDeps = {
  getStream: () => Promise<MediaStream>
  loadDetector: () => Promise<HandDetector>
  onStatus: (status: HandStatus) => void
  onFrame: (output: GestureOutput) => void
  requestFrame?: (cb: () => void) => number
  cancelFrame?: (id: number) => void
  now?: () => number
}

export type HandController = {
  start(video: HTMLVideoElement): Promise<void>
  stop(): void
}

const NO_HAND: GestureOutput = { cursor: null, pinching: false, fistProgress: 0, action: null }

export const getCameraStream = (): Promise<MediaStream> =>
  navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
    audio: false,
  })

function cameraError(e: unknown): HandError {
  const name = (e as { name?: string } | null)?.name
  if (name === 'NotAllowedError') return 'denied'
  if (name === 'NotReadableError') return 'busy'
  return 'no-camera'
}

const stopTracks = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop())

/** Owns the camera, the model and the detection loop. Every way out releases the camera. */
export function createHandController({
  getStream,
  loadDetector,
  onStatus,
  onFrame,
  requestFrame = (cb) => requestAnimationFrame(cb),
  cancelFrame = (id) => cancelAnimationFrame(id),
  now = () => performance.now(),
}: ControllerDeps): HandController {
  // Bumped by every start/stop/error: async work from an older session sees it and bows out.
  let session = 0
  let release: () => void = () => undefined

  function end(status: HandStatus) {
    session++
    release()
    release = () => undefined
    onFrame(NO_HAND)
    onStatus(status)
  }

  async function start(video: HTMLVideoElement) {
    release()
    const current = ++session
    const isCurrent = () => current === session
    const fail = (error: HandError) => end({ kind: 'error', error })

    let stream: MediaStream | null = null
    let detector: HandDetector | null = null
    let frameId: number | null = null
    let gesture = initialGestureState()
    const resetGesture = () => { gesture = initialGestureState() }

    document.addEventListener('visibilitychange', resetGesture)
    release = () => {
      document.removeEventListener('visibilitychange', resetGesture)
      if (frameId !== null) cancelFrame(frameId)
      if (stream) stopTracks(stream)
      video.srcObject = null
      detector?.dispose()
    }

    onStatus({ kind: 'loading' })

    try {
      const opened = await getStream()
      if (!isCurrent()) return stopTracks(opened)
      stream = opened
      opened.getTracks().forEach((track) =>
        track.addEventListener('ended', () => { if (isCurrent()) fail('disconnected') })
      )
      video.srcObject = opened
      await video.play()
    } catch (e) {
      if (isCurrent()) fail(cameraError(e))
      return
    }
    if (!isCurrent()) return

    let model: HandDetector
    try {
      model = await loadDetector()
    } catch {
      if (isCurrent()) fail('load-failed')
      return
    }
    if (!isCurrent()) return model.dispose()
    detector = model

    let tracking = false
    const schedule = () => { frameId = requestFrame(() => void runFrame()) }

    async function runFrame() {
      if (document.hidden) return schedule()
      try {
        const hand = await model.detect(video)
        if (!isCurrent()) return
        const { state, output } = stepGesture(gesture, hand, now())
        gesture = state
        // The cursor outlives short dropouts, so the status doesn't flicker either.
        if (!!output.cursor !== tracking) {
          tracking = !tracking
          onStatus({ kind: tracking ? 'tracking' : 'searching' })
        }
        onFrame(output)
      } catch {
        if (isCurrent()) fail('load-failed')
        return
      }
      if (isCurrent()) schedule()
    }

    onStatus({ kind: 'searching' })
    schedule()
  }

  return { start, stop: () => end({ kind: 'off' }) }
}
