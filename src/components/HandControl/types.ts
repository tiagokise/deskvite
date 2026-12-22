export type Point = { x: number; y: number }

/** 21 MediaPipe hand points in video pixels, already mirrored. */
export type HandFrame = { points: Point[]; width: number; height: number }

export interface HandDetector {
  detect(video: HTMLVideoElement): Promise<HandFrame | null>
  dispose(): void
}
