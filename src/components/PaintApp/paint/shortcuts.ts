type KeyInfo = { key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }
type KeyContext = { isEditingText: boolean; targetIsInput: boolean }

export type ShortcutAction = 'delete' | 'undo' | 'redo'

/** Maps a keydown to a canvas action; ignores keys while the user is typing. */
export function shortcutAction(e: KeyInfo, ctx: KeyContext): ShortcutAction | null {
  if (ctx.isEditingText || ctx.targetIsInput) return null
  if (e.key === 'Delete' || e.key === 'Backspace') return 'delete'
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') return e.shiftKey ? 'redo' : 'undo'
  return null
}
