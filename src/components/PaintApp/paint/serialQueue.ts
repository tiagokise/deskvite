/**
 * Runs async tasks one at a time, in the order they were queued. Used for undo/redo so a slow
 * restore (e.g. decoding an image) can never finish after a newer one and overwrite it.
 */
export function createSerialQueue() {
  let tail: Promise<void> = Promise.resolve()
  let count = 0
  return {
    run(task: () => Promise<void>): Promise<void> {
      count++
      tail = tail
        .then(task)
        .catch((error) => console.warn('[paint] restore failed', error))
        .finally(() => { count-- })
      return tail
    },
    pending: () => count,
    idle: () => tail,
  }
}
