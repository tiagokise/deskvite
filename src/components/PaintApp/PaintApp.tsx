import { Suspense, lazy, useEffect, useState } from 'react'
import { CircularProgress, IconButton, Tooltip } from '@mui/material'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'
import { AppWindow } from '../AppWindow/AppWindow'
import { colors } from '../../styles/theme'
import { useFullscreen } from './paint/fullscreen'
import { PaintLoadBoundary } from './PaintLoadBoundary'
import * as S from './PaintApp.styles'

const loadPaintCanvas = () => lazy(() => import('./PaintCanvas'))

type PaintAppProps = {
  paintOpen: boolean
  setPaintOpen: (open: boolean) => void
}

export function PaintApp({ paintOpen, setPaintOpen }: PaintAppProps) {
  // Mount the editor on first open and keep it mounted so the drawing survives closing.
  const [hasOpened, setHasOpened] = useState(false)
  useEffect(() => { if (paintOpen) setHasOpened(true) }, [paintOpen])

  // React caches a failed lazy import, so a retry needs a fresh one.
  const [PaintCanvas, setPaintCanvas] = useState(loadPaintCanvas)

  const fullscreen = useFullscreen()
  const { exit } = fullscreen
  // Leaving the app (close button or opening another app) also leaves fullscreen.
  useEffect(() => { if (!paintOpen) exit() }, [paintOpen, exit])

  const fsLabel = fullscreen.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'

  return (
    <AppWindow
      id="paint"
      title="Pintura"
      filename="sem-titulo.png"
      width={1240}
      fill
      keepMounted={hasOpened}
      maximized={paintOpen && fullscreen.isFullscreen}
      isOpen={paintOpen}
      onClose={() => setPaintOpen(false)}
      actions={
        fullscreen.supported && (
          <Tooltip title={fsLabel}>
            <IconButton size="small" aria-label={fsLabel} onClick={fullscreen.toggle} data-needs-mouse sx={{ color: colors.ink }}>
              {fullscreen.isFullscreen ? <FullscreenExitIcon fontSize="small" /> : <FullscreenIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        )
      }
    >
      {hasOpened && (
        <PaintLoadBoundary onRetry={() => setPaintCanvas(loadPaintCanvas)}>
          <Suspense fallback={<S.Loading><CircularProgress /></S.Loading>}>
            <PaintCanvas active={paintOpen} />
          </Suspense>
        </PaintLoadBoundary>
      )}
    </AppWindow>
  )
}
