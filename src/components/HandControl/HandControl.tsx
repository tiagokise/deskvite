import { useEffect, useRef, useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import { colors } from '../../styles/theme'
import {
  createHandController,
  getCameraStream,
  type HandController,
  type HandError,
  type HandStatus,
} from './controller'
import type { GestureOutput } from './gestures'
import { clickAt, needsMouse, scrollAt } from './pageActions'
import * as S from './HandControl.styles'

export const isHandControlSupported = (): boolean =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

const GESTURES = [
  ['Mover a mão', 'Move o cursor'],
  ['Pinça curta', 'Junte e solte polegar e indicador para clicar'],
  ['Pinça segurada', 'Mova para cima ou para baixo para rolar'],
  ['Punho fechado', 'Segure por cerca de 1 segundo para fechar a janela'],
]

const ERRORS: Record<HandError, string> = {
  denied: 'A câmera foi bloqueada. Libere o acesso nas permissões do navegador.',
  'no-camera': 'Nenhuma câmera encontrada.',
  busy: 'A câmera está em uso por outro programa.',
  'load-failed': 'Não foi possível carregar o reconhecimento da mão.',
  disconnected: 'A câmera foi desconectada.',
}

function statusText(status: HandStatus): string {
  switch (status.kind) {
    case 'error': return ERRORS[status.error]
    case 'searching': return 'Procurando sua mão'
    case 'tracking': return 'Mão detectada'
    default: return 'Carregando…'
  }
}

type CursorView = { x: number; y: number; pinching: boolean; fistProgress: number; hint: string | null }

/** Screen pixels, kept 1px inside the window so there is always an element underneath. */
const toPixels = (n: number, size: number) => Math.min(size - 1, Math.max(1, n * size))

function hintFor(target: Element | null): string | null {
  if (!needsMouse(target)) return null
  return target?.tagName === 'IFRAME' ? 'Use o mouse aqui' : 'Use o mouse para este botão'
}

type HandControlProps = {
  /** Shows the explanation; the camera only starts from its button. */
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseApp: () => void
  /** Tests only. */
  createController?: typeof createHandController
}

/** "Usar a mão": explanation, camera panel and the cursor driven by the visitor's hand. */
export function HandControl({
  open,
  onOpenChange,
  onCloseApp,
  createController = createHandController,
}: HandControlProps) {
  const [on, setOn] = useState(false)
  const [status, setStatus] = useState<HandStatus>({ kind: 'off' })
  const [cursor, setCursor] = useState<CursorView | null>(null)
  const video = useRef<HTMLVideoElement>(null)
  const controller = useRef<HandController | null>(null)

  const handleFrame = ({ cursor: at, pinching, fistProgress, action }: GestureOutput) => {
    if (!at) return setCursor(null)
    const x = toPixels(at.x, window.innerWidth)
    const y = toPixels(at.y, window.innerHeight)
    if (action?.type === 'click') clickAt(x, y)
    if (action?.type === 'scroll') scrollAt(x, y, action.dy * window.innerHeight)
    if (action?.type === 'close') onCloseApp()
    setCursor({ x, y, pinching, fistProgress, hint: hintFor(document.elementFromPoint(x, y)) })
  }
  // The controller outlives renders; it always calls the latest handler.
  const onFrame = useRef(handleFrame)
  onFrame.current = handleFrame

  useEffect(() => {
    if (!on || !video.current) return
    const hand = createController({
      getStream: getCameraStream,
      loadDetector: () => import('./detector').then((m) => m.createHandDetector()),
      onStatus: setStatus,
      onFrame: (output) => onFrame.current(output),
    })
    controller.current = hand
    void hand.start(video.current)
    return () => {
      controller.current = null
      hand.stop()
      setCursor(null)
    }
  }, [on, createController])

  // Asked again while running: the panel is already on screen, nothing to explain.
  useEffect(() => {
    if (on && open) onOpenChange(false)
  }, [on, open, onOpenChange])

  const retry = () => {
    if (video.current) void controller.current?.start(video.current)
  }

  return (
    <>
      <Dialog open={open && !on} onClose={() => onOpenChange(false)} aria-labelledby="hand-control-title">
        <DialogTitle id="hand-control-title">Usar a mão</DialogTitle>
        <DialogContent>
          <S.Gestures>
            {GESTURES.map(([gesture, action]) => (
              <div key={gesture} style={{ display: 'contents' }}>
                <dt>{gesture}</dt>
                <dd>{action}</dd>
              </div>
            ))}
          </S.Gestures>
          O vídeo é processado no seu navegador e não é enviado nem gravado.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => onOpenChange(false)}>Agora não</Button>
          <Button variant="contained" onClick={() => { setOn(true); onOpenChange(false) }}>
            Ligar câmera
          </Button>
        </DialogActions>
      </Dialog>

      {on && (
        <S.Panel aria-label="Controle com a mão">
          <S.Video ref={video} muted playsInline hidden={status.kind === 'error'} />
          <S.PanelBody>
            <S.Status role="status">{statusText(status)}</S.Status>
            {status.kind === 'error' && (
              <Button size="small" variant="contained" onClick={retry}>Tentar de novo</Button>
            )}
            <Button size="small" variant="outlined" onClick={() => setOn(false)}>Desligar</Button>
          </S.PanelBody>
        </S.Panel>
      )}

      {on && cursor && (
        <S.Cursor data-hand-cursor aria-hidden="true" style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}>
          <S.Ring style={{ background: `conic-gradient(${colors.accent} ${cursor.fistProgress * 360}deg, transparent 0)` }} />
          <S.Dot style={{ transform: `scale(${cursor.pinching ? 0.6 : 1})` }} />
          {cursor.hint && (
            <S.Hint $left={cursor.x > window.innerWidth / 2} $above={cursor.y > window.innerHeight / 2}>
              {cursor.hint}
            </S.Hint>
          )}
        </S.Cursor>
      )}
    </>
  )
}
