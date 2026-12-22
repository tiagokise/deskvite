import styled from 'styled-components'
import { MOBILE, TOPBAR_HEIGHT, colors, fonts } from '../../styles/theme'

export const MenuBar = styled.header`
  flex-shrink: 0;
  height: ${TOPBAR_HEIGHT}px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 12px 0 16px;
  background: ${colors.ink};
  color: ${colors.paper};
  position: relative;
  z-index: 110;

  ${MOBILE} {
    gap: 8px;
    padding: 0 8px 0 12px;
  }
`

export const Logo = styled.span`
  font-weight: 500;
  font-size: 15px;
  letter-spacing: 0.5px;
  white-space: nowrap;
`

export const LogoDot = styled.span`
  color: ${colors.accent};
`

export const Links = styled.nav`
  display: flex;
  gap: 4px;

  ${MOBILE} {
    display: none;
  }
`

const barButton = `
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  border-radius: 6px;
  &:focus-visible { outline: 2px solid ${colors.accent}; outline-offset: 2px; }
`

export const Link = styled.button`
  ${barButton}
  padding: 4px 8px;
  font-size: 13px;
  color: ${colors.muted};
  &:hover { color: ${colors.paper}; }
`

export const Clock = styled.button`
  ${barButton}
  margin-left: auto;
  padding: 4px 8px;
  font-family: ${fonts.mono};
  font-size: 12px;
  color: ${colors.muted};
  &:hover { color: ${colors.paper}; }
`

export const HandButton = styled.button`
  ${barButton}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  font-size: 13px;
  white-space: nowrap;
  color: ${colors.muted};
  &:hover { color: ${colors.paper}; }

  /* Not enough room for every label: keep the icon (the button has an aria-label). */
  @media (max-width: 960px) {
    .label { display: none; }
  }
  ${MOBILE} {
    display: none;
  }
`

export const ContactButton = styled.button`
  ${barButton}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border-radius: 999px;
  background: ${colors.accent};
  color: ${colors.ink};
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  &:hover { background: #ff774f; }

  ${MOBILE} {
    padding: 6px 10px;
    .label { display: none; }
  }
`
