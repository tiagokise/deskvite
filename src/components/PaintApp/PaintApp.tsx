import { Suspense, lazy, useEffect, useState } from 'react'
import { CircularProgress } from '@mui/material'
import HighlightOffTwoToneIcon from '@mui/icons-material/HighlightOffTwoTone'
import * as S from './PaintApp.styles'

const PaintCanvas = lazy(() => import('./PaintCanvas'))

type PaintAppProps = {
  paintOpen: boolean;
  setPaintOpen: (open: boolean) => void;
};

export function PaintApp({ paintOpen, setPaintOpen }: PaintAppProps) {
  // Mount the editor on first open and keep it mounted so the drawing survives closing.
  const [hasOpened, setHasOpened] = useState(false)
  useEffect(() => { if (paintOpen) setHasOpened(true) }, [paintOpen])

  return (
    <S.PaintApp isOpen={paintOpen}>
      <S.ClockWrapper>
        <S.CloseButton aria-label="Fechar" onClick={() => setPaintOpen(false)}>
          <HighlightOffTwoToneIcon />
        </S.CloseButton>
        {hasOpened && (
          <Suspense fallback={<S.Loading><CircularProgress /></S.Loading>}>
            <PaintCanvas active={paintOpen} />
          </Suspense>
        )}
      </S.ClockWrapper>
    </S.PaintApp>
  )
}
