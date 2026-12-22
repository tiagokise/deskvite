// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'

// Fakes the library the way 2.0.1 behaves: points are scaled by the element's width/height attributes.
const estimateHands = vi.fn(async (v: HTMLVideoElement) => [
  { keypoints: Array.from({ length: 21 }, () => ({ x: 0.5 * v.width, y: 0.5 * v.height, name: 'p' })) },
])
vi.mock('@tensorflow/tfjs-backend-webgl', () => ({}))
vi.mock('@tensorflow/tfjs-core', () => ({ setBackend: async () => true, ready: async () => undefined }))
vi.mock('@tensorflow-models/hand-pose-detection', () => ({
  SupportedModels: { MediaPipeHands: 'MediaPipeHands' },
  createDetector: async () => ({ estimateHands, dispose: () => undefined }),
}))
import { createHandDetector } from './detector'

function video(width: number, height: number) {
  const v = document.createElement('video')
  Object.defineProperties(v, { videoWidth: { value: width }, videoHeight: { value: height } })
  return v
}

describe('createHandDetector', () => {
  beforeEach(() => { estimateHands.mockClear() })

  it('devolve pontos em pixels do vídeo mesmo sem width/height na tag', async () => {
    const frame = await (await createHandDetector()).detect(video(640, 480))
    expect(frame).toMatchObject({ width: 640, height: 480 })
    expect(frame?.points).toHaveLength(21)
    expect(frame?.points[5]).toEqual({ x: 320, y: 240 })
  })

  it('vídeo ainda sem imagem não é analisado', async () => {
    expect(await (await createHandDetector()).detect(video(0, 0))).toBeNull()
    expect(estimateHands).not.toHaveBeenCalled()
  })
})
