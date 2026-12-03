import { useEffect, useRef, type ReactNode } from 'react'
import { IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { colors } from '../../styles/theme'
import * as S from './AppWindow.styles'

type AppWindowProps = {
  id: string
  title: string
  isOpen: boolean
  onClose: () => void
  /** Desktop width in px (capped to the viewport). */
  width?: number
  /** Decorative file name shown in the title bar (e.g. "sobre-mim.txt"). */
  filename?: string
  /** Content takes the full window height with no padding (e.g. an iframe). */
  fill?: boolean
  /** Covers the whole screen (used with page fullscreen). */
  maximized?: boolean
  /** Extra title-bar controls, before the close button. */
  actions?: ReactNode
  /** Change it when the window switches views: the content remounts, scrolled to the top. */
  viewKey?: string
  /** Keep the content mounted (hidden) while closed, e.g. so a drawing survives closing. */
  keepMounted?: boolean
  children?: ReactNode
}

/** Accessible window frame: titled dialog, close button, focus on open, fullscreen on phones. */
export function AppWindow({
  id,
  title,
  isOpen,
  onClose,
  width = 720,
  filename,
  fill,
  maximized,
  actions,
  viewKey,
  keepMounted,
  children,
}: AppWindowProps) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (isOpen) ref.current?.focus()
  }, [isOpen])

  if (!isOpen && !keepMounted) return null
  const titleId = `${id}-title`
  return (
    <S.Window
      ref={ref}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      hidden={!isOpen}
      $width={width}
      $fill={fill}
      $maximized={maximized}
    >
      <S.TitleBar>
        <S.Dot $color={colors.accent} aria-hidden="true" />
        <S.Dot $color={colors.yellow} aria-hidden="true" />
        <S.Title id={titleId}>{title}</S.Title>
        {filename && <S.Filename aria-hidden="true">{filename}</S.Filename>}
        <S.Actions>
          {actions}
          <IconButton size="small" aria-label="Fechar" onClick={onClose} sx={{ color: colors.ink }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </S.Actions>
      </S.TitleBar>
      <S.Content key={viewKey} $fill={fill}>{children}</S.Content>
    </S.Window>
  )
}
