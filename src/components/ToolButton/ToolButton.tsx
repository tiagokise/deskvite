import type { MouseEvent, ReactNode } from 'react'
import styled from 'styled-components'
import { IconButton, Tooltip } from '@mui/material'
import { colors } from '../../styles/theme'

type ToolButtonProps = {
  label: string
  /** Toggle state; omit for plain actions (no aria-pressed). */
  active?: boolean
  disabled?: boolean
  /** The browser requires a real click (e.g. file picker); hand control tells the visitor. */
  needsMouse?: boolean
  onClick: (e: MouseEvent<HTMLButtonElement>) => void
  children: ReactNode
}

/** Square icon button used in app toolbars (Texto, Pintura): tooltip, aria-label, yellow when active. */
export function ToolButton({ label, active, disabled, needsMouse, onClick, children }: ToolButtonProps) {
  return (
    <Tooltip title={label}>
      <span>
        <IconButton
          size="small"
          aria-label={label}
          aria-pressed={active === undefined ? undefined : active}
          disabled={disabled}
          data-needs-mouse={needsMouse || undefined}
          onClick={onClick}
          sx={{
            color: colors.ink,
            borderRadius: '6px',
            ...(active && { backgroundColor: colors.yellow, '&:hover': { backgroundColor: colors.yellow } }),
          }}
        >
          {children}
        </IconButton>
      </span>
    </Tooltip>
  )
}

export const ToolDivider = styled.span.attrs({ 'aria-hidden': true })`
  width: 1.5px;
  height: 22px;
  margin: 0 6px;
  flex-shrink: 0;
  background: ${colors.dot};
`
