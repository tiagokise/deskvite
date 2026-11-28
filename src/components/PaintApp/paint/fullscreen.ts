import { useCallback, useEffect, useState } from 'react'

export const isFullscreenSupported = (doc: Document = document): boolean => !!doc.fullscreenEnabled

/**
 * Fullscreen of the whole page (the Paint window then maximizes itself via CSS). Using the
 * document instead of the window element keeps MUI menus/tooltips, which portal to <body>, visible.
 */
export function useFullscreen() {
  const supported = typeof document !== 'undefined' && isFullscreenSupported(document)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const enter = useCallback(() => { void document.documentElement.requestFullscreen().catch(() => undefined) }, [])
  const exit = useCallback(() => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined) }, [])
  const toggle = useCallback(() => (document.fullscreenElement ? exit() : enter()), [enter, exit])

  return { supported, isFullscreen, toggle, exit }
}
