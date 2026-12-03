import styled, { css, keyframes } from 'styled-components'
import { DOCK_HEIGHT, DOCK_HEIGHT_MOBILE, MOBILE, colors, fonts, hardShadow } from '../../styles/theme'

export { DOCK_HEIGHT }

const enter = keyframes`
  from { opacity: 0; transform: translateX(-50%) scale(0.97); }
  to { opacity: 1; transform: translateX(-50%) scale(1); }
`

export const Window = styled.section<{ $width: number; $fill?: boolean; $maximized?: boolean }>`
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: min(${({ $width }) => $width}px, calc(100vw - 40px));
  /* Stop above the dock, which floats over the bottom of the desktop. */
  max-height: calc(100% - 20px - ${DOCK_HEIGHT}px);
  ${({ $fill }) => $fill && css`height: calc(100% - 20px - ${DOCK_HEIGHT}px);`}
  display: flex;
  flex-direction: column;
  background-color: ${colors.white};
  color: ${colors.ink};
  border: 2px solid ${colors.ink};
  border-radius: 8px;
  box-shadow: ${hardShadow(6)};
  z-index: 50;
  outline: none;
  font-family: ${fonts.body};

  &[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${enter} 120ms ease-out;
  }

  ${MOBILE} {
    inset: 0 0 ${DOCK_HEIGHT_MOBILE}px 0;
    transform: none;
    width: auto;
    height: auto;
    max-height: none;
    border-radius: 0;
    border: none;
    box-shadow: none;
    animation: none;
  }

  ${({ $maximized }) =>
    $maximized &&
    css`
      && {
        position: fixed;
        inset: 0;
        transform: none;
        width: auto;
        height: auto;
        max-height: none;
        border-radius: 0;
        border: none;
        box-shadow: none;
        z-index: 1200;
        animation: none;
      }
    `}
`

export const TitleBar = styled.header`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 6px 6px 12px;
  border-bottom: 2px solid ${colors.ink};
  flex-shrink: 0;
`

export const Dot = styled.span<{ $color: string }>`
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  border: 1.5px solid ${colors.ink};
  flex-shrink: 0;
`

export const Title = styled.h2`
  margin: 0 0 0 4px;
  font-size: 0.9rem;
  font-weight: 500;
`

export const Filename = styled.span`
  font-family: ${fonts.mono};
  font-size: 0.75rem;
  color: ${colors.text2};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

export const Actions = styled.div`
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 2px;
`

export const Content = styled.div<{ $fill?: boolean }>`
  overflow: auto;
  padding: ${({ $fill }) => ($fill ? '0' : '20px')};
  min-height: 0;
  flex: ${({ $fill }) => ($fill ? '1' : 'initial')};
  display: ${({ $fill }) => ($fill ? 'flex' : 'block')};
`
