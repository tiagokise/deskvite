import { useEffect, useRef, type ReactNode } from 'react'
import HighlightOffTwoToneIcon from '@mui/icons-material/HighlightOffTwoTone'
import * as S from './AppWindow.styles'

type AppWindowProps = {
  id: string
  title: string
  isOpen: boolean
  onClose: () => void
  /** Desktop width in px (capped to the viewport). */
  width?: number
  children?: ReactNode
}

/** Accessible window frame: titled dialog, close button, focus on open, fullscreen on phones. */
export function AppWindow({ id, title, isOpen, onClose, width = 720, children }: AppWindowProps) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (isOpen) ref.current?.focus()
  }, [isOpen])

  if (!isOpen) return null
  const titleId = `${id}-title`
  return (
    <S.Window ref={ref} role="dialog" aria-labelledby={titleId} tabIndex={-1} $width={width}>
      <S.TitleBar>
        <S.Title id={titleId}>{title}</S.Title>
        <S.CloseButton aria-label="Fechar" onClick={onClose}>
          <HighlightOffTwoToneIcon />
        </S.CloseButton>
      </S.TitleBar>
      <S.Content>{children}</S.Content>
    </S.Window>
  )
}
