export type History = {
  push(snapshot: string): void
  undo(): string | null
  redo(): string | null
  canUndo(): boolean
  canRedo(): boolean
  reset(snapshot: string): void
}

/** Undo/redo stack of serialized canvas snapshots. Keeps at most `limit` undo steps. */
export function createHistory(limit = 30): History {
  let past: string[] = []
  let future: string[] = []
  let current: string | null = null

  return {
    push(snapshot) {
      if (current !== null) past.push(current)
      if (past.length > limit) past = past.slice(past.length - limit)
      current = snapshot
      future = []
    },
    undo() {
      if (!past.length || current === null) return null
      future.push(current)
      current = past.pop() as string
      return current
    },
    redo() {
      if (!future.length || current === null) return null
      past.push(current)
      current = future.pop() as string
      return current
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    reset(snapshot) {
      past = []
      future = []
      current = snapshot
    },
  }
}
