/**
 * Stands in for `@mediapipe/hands` (aliased in vite.config.ts). hand-pose-detection imports it
 * for its "mediapipe" runtime, which we don't use, and the real package has no ES exports.
 */
export class Hands {
  constructor() {
    throw new Error('runtime mediapipe não suportado')
  }
}
