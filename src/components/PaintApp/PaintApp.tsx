import { Suspense, lazy, useEffect, useState } from 'react'
import { CircularProgress, Tooltip } from '@mui/material'
import HighlightOffTwoToneIcon from '@mui/icons-material/HighlightOffTwoTone'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'
import { useFullscreen } from './paint/fullscreen'
import { PaintLoadBoundary } from './PaintLoadBoundary'
import * as S from './PaintApp.styles'

const loadPaintCanvas = () => lazy(() => import('./PaintCanvas'))

type PaintAppProps = {
  paintOpen: boolean;
  setPaintOpen: (open: boolean) => void;
};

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

  const maximized = paintOpen && fullscreen.isFullscreen

  return (
    <S.PaintApp isOpen={paintOpen} $maximized={maximized}>
      <S.ClockWrapper>
        <S.WindowButtons>
          {fullscreen.supported && (
            <Tooltip title={fullscreen.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}>
              <S.WindowButton
                aria-label={fullscreen.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                onClick={fullscreen.toggle}
              >
                {fullscreen.isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
              </S.WindowButton>
            </Tooltip>
          )}
          <S.WindowButton aria-label="Fechar" onClick={() => setPaintOpen(false)}>
            <HighlightOffTwoToneIcon />
          </S.WindowButton>
        </S.WindowButtons>
        {hasOpened && (
          <PaintLoadBoundary onRetry={() => setPaintCanvas(loadPaintCanvas)}>
            <Suspense fallback={<S.Loading><CircularProgress /></S.Loading>}>
              <PaintCanvas active={paintOpen} />
            </Suspense>
          </PaintLoadBoundary>
        )}
      </S.ClockWrapper>
    </S.PaintApp>
  )
}
