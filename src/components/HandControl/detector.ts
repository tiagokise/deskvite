import '@tensorflow/tfjs-backend-webgl'
import * as tf from '@tensorflow/tfjs-core'
import { SupportedModels, createDetector } from '@tensorflow-models/hand-pose-detection'
import type { HandDetector } from './types'

/** The only module that knows TensorFlow.js. Load it with `import()`: it is heavy. */
export async function createHandDetector(): Promise<HandDetector> {
  if (!(await tf.setBackend('webgl'))) throw new Error('WebGL indisponível')
  await tf.ready()
  const detector = await createDetector(SupportedModels.MediaPipeHands, {
    runtime: 'tfjs',
    modelType: 'lite',
    maxHands: 1,
    detectorModelUrl: '/models/hand/detector/model.json',
    landmarkModelUrl: '/models/hand/landmark/model.json',
  })
  return {
    async detect(video) {
      const { videoWidth: width, videoHeight: height } = video
      if (!width || !height) return null
      // The library scales points by these attributes, which are 0 unless set (points become NaN).
      if (video.width !== width) video.width = width
      if (video.height !== height) video.height = height
      const [hand] = await detector.estimateHands(video, { flipHorizontal: true })
      if (!hand) return null
      return {
        points: hand.keypoints.map(({ x, y }) => ({ x, y })),
        width,
        height,
      }
    },
    dispose: () => detector.dispose(),
  }
}
