// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { createHandController, type HandStatus } from './controller'
import type { GestureOutput } from './gestures'
import { fist, open } from './testHand'
import type { HandDetector, HandFrame } from './types'

const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve() }

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => { resolve = r })
  return { promise, resolve }
}

function fakeStream() {
  const track = Object.assign(new EventTarget(), { stop: vi.fn() })
  return { track, stream: { getTracks: () => [track] } as unknown as MediaStream }
}

function fakeDetector() {
  let frame: HandFrame | null = null
  const detector = { detect: vi.fn(async () => frame), dispose: vi.fn() } satisfies HandDetector
  return { detector, see: (f: HandFrame | null) => { frame = f } }
}

function fakeVideo() {
  const video = document.createElement('video')
  let source: unknown = null
  Object.defineProperty(video, 'srcObject', { get: () => source, set: (s) => { source = s } })
  video.play = async () => undefined
  return video
}

const setHidden = (hidden: boolean) => {
  Object.defineProperty(document, 'hidden', { value: hidden, configurable: true })
  document.dispatchEvent(new Event('visibilitychange'))
}
afterEach(() => setHidden(false))

function setup(overrides: { getStream?: () => Promise<MediaStream>; loadDetector?: () => Promise<HandDetector> } = {}) {
  const camera = fakeStream()
  const model = fakeDetector()
  const statuses: HandStatus[] = []
  const frames: GestureOutput[] = []
  const queue = new Map<number, () => void>()
  let nextId = 1
  let time = 0
  const getStream = vi.fn(overrides.getStream ?? (async () => camera.stream))
  const loadDetector = vi.fn(overrides.loadDetector ?? (async () => model.detector))
  const controller = createHandController({
    getStream,
    loadDetector,
    onStatus: (s) => statuses.push(s),
    onFrame: (f) => frames.push(f),
    requestFrame: (cb) => { queue.set(nextId, cb); return nextId++ },
    cancelFrame: (id) => { queue.delete(id) },
    now: () => time,
  })
  /** Runs the scheduled frame at the given time. */
  const tick = async (at: number) => {
    time = at
    const pending = [...queue.values()]
    queue.clear()
    pending.forEach((cb) => cb())
    await flush()
  }
  const video = fakeVideo()
  return { ...camera, ...model, statuses, frames, queue, getStream, loadDetector, controller, tick, video }
}
const last = <T,>(list: T[]) => list[list.length - 1]

describe('createHandController', () => {
  it('vai de loading a searching e tracking, e volta a searching sem mão', async () => {
    const t = setup()
    await t.controller.start(t.video)
    await t.tick(0)
    t.see(open())
    await t.tick(50)
    await t.tick(100)
    t.see(null)
    await t.tick(500)
    expect(t.statuses.map((s) => s.kind)).toEqual(['loading', 'searching', 'tracking', 'searching'])
    expect(last(t.frames).cursor).toBeNull()
  })

  it('uma falha de um quadro não pisca o estado', async () => {
    const t = setup()
    await t.controller.start(t.video)
    t.see(open())
    await t.tick(50)
    t.see(null)
    await t.tick(100)
    expect(last(t.statuses)).toEqual({ kind: 'tracking' })
  })

  it('desligar para todas as trilhas, descarta o detector e esconde o cursor', async () => {
    const t = setup()
    await t.controller.start(t.video)
    t.see(open())
    await t.tick(50)
    t.controller.stop()
    expect(t.track.stop).toHaveBeenCalled()
    expect(t.detector.dispose).toHaveBeenCalledTimes(1)
    expect(t.video.srcObject).toBeNull()
    expect(t.queue.size).toBe(0)
    expect(last(t.frames).cursor).toBeNull()
    expect(last(t.statuses)).toEqual({ kind: 'off' })
  })

  it('desligar enquanto a câmera é pedida libera a câmera quando ela chega', async () => {
    const camera = deferred<MediaStream>()
    const t = setup({ getStream: () => camera.promise })
    const started = t.controller.start(t.video)
    t.controller.stop()
    camera.resolve(t.stream)
    await started
    expect(t.track.stop).toHaveBeenCalled()
    expect(t.loadDetector).not.toHaveBeenCalled()
    expect(last(t.statuses)).toEqual({ kind: 'off' })
  })

  it('desligar enquanto o modelo carrega descarta o detector quando ele chega', async () => {
    const model = deferred<HandDetector>()
    const t = setup({ loadDetector: () => model.promise })
    const started = t.controller.start(t.video)
    await flush()
    t.controller.stop()
    expect(t.track.stop).toHaveBeenCalled()
    model.resolve(t.detector)
    await started
    expect(t.detector.dispose).toHaveBeenCalledTimes(1)
    expect(t.queue.size).toBe(0)
    expect(last(t.statuses)).toEqual({ kind: 'off' })
  })

  it('desligar durante uma detecção não gera mais quadros', async () => {
    const t = setup()
    const slow = deferred<HandFrame | null>()
    t.detector.detect.mockImplementation(() => slow.promise)
    await t.controller.start(t.video)
    await t.tick(50)
    t.controller.stop()
    const count = t.frames.length
    slow.resolve(open())
    await flush()
    expect(t.frames).toHaveLength(count)
    expect(t.queue.size).toBe(0)
  })

  it.each([
    ['NotAllowedError', 'denied'],
    ['NotFoundError', 'no-camera'],
    ['NotReadableError', 'busy'],
    ['OverconstrainedError', 'no-camera'],
  ])('câmera com %s vira %s e não carrega o modelo', async (name, error) => {
    const t = setup({ getStream: async () => { throw Object.assign(new Error(name), { name }) } })
    await t.controller.start(t.video)
    expect(last(t.statuses)).toEqual({ kind: 'error', error })
    expect(t.loadDetector).not.toHaveBeenCalled()
  })

  it('falha do modelo vira load-failed e libera a câmera', async () => {
    const t = setup({ loadDetector: async () => { throw new Error('rede') } })
    await t.controller.start(t.video)
    expect(last(t.statuses)).toEqual({ kind: 'error', error: 'load-failed' })
    expect(t.track.stop).toHaveBeenCalled()
  })

  it('falha durante a detecção vira load-failed e libera a câmera', async () => {
    const t = setup()
    t.detector.detect.mockRejectedValue(new Error('webgl'))
    await t.controller.start(t.video)
    await t.tick(50)
    expect(last(t.statuses)).toEqual({ kind: 'error', error: 'load-failed' })
    expect(t.track.stop).toHaveBeenCalled()
  })

  it('câmera desconectada vira disconnected e esconde o cursor', async () => {
    const t = setup()
    await t.controller.start(t.video)
    t.see(open())
    await t.tick(50)
    t.track.dispatchEvent(new Event('ended'))
    expect(last(t.statuses)).toEqual({ kind: 'error', error: 'disconnected' })
    expect(last(t.frames).cursor).toBeNull()
    expect(t.queue.size).toBe(0)
  })

  it('aba oculta não detecta e zera o punho ao voltar', async () => {
    const t = setup()
    await t.controller.start(t.video)
    t.see(fist())
    await t.tick(0)
    await t.tick(900)
    setHidden(true)
    const calls = t.detector.detect.mock.calls.length
    await t.tick(1000)
    expect(t.detector.detect).toHaveBeenCalledTimes(calls)
    setHidden(false)
    await t.tick(5000)
    expect(t.detector.detect).toHaveBeenCalledTimes(calls + 1)
    expect(t.frames.filter((f) => f.action)).toEqual([])
    expect(last(t.frames).fistProgress).toBe(0)
  })

  it('pode ligar de novo depois de um erro', async () => {
    let fail = true
    const camera = fakeStream()
    const t = setup({ getStream: async () => { if (fail) throw new Error('x'); return camera.stream } })
    await t.controller.start(t.video)
    fail = false
    await t.controller.start(t.video)
    expect(last(t.statuses)).toEqual({ kind: 'searching' })
  })
})
