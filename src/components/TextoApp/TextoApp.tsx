import { Suspense, lazy, useState } from 'react'
import { CircularProgress } from '@mui/material'
import { AppWindow } from '../AppWindow/AppWindow'
import { PaintLoadBoundary } from '../PaintApp/PaintLoadBoundary'
import * as S from './TextoApp.styles'

const loadEditor = () => lazy(() => import('./TextoEditor'))

type TextoAppProps = { isOpen: boolean; onClose: () => void }

/** Window shell for the text editor; the editor itself (Tiptap) is loaded on first open. */
export function TextoApp({ isOpen, onClose }: TextoAppProps) {
  // React caches a failed lazy import, so a retry needs a fresh one.
  const [TextoEditor, setTextoEditor] = useState(loadEditor)

  return (
    <AppWindow id="texto" title="Texto" filename="sem-titulo.rtf" isOpen={isOpen} onClose={onClose} width={860} fill>
      <PaintLoadBoundary appName="o editor de texto" onRetry={() => setTextoEditor(loadEditor)}>
        <Suspense fallback={<S.Loading><CircularProgress /></S.Loading>}>
          <TextoEditor />
        </Suspense>
      </PaintLoadBoundary>
    </AppWindow>
  )
}
