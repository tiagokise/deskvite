import styled from 'styled-components'
import { DOCK_HEIGHT, colors, fonts, hardShadow } from '../../styles/theme'

/** Above MUI modals (1300), so "Desligar" is always reachable. */
export const Panel = styled.aside`
  position: fixed;
  right: 16px;
  bottom: 16px;
  width: 200px;
  z-index: 1400;
  background: ${colors.white};
  color: ${colors.ink};
  border: 2px solid ${colors.ink};
  border-radius: 8px;
  box-shadow: ${hardShadow(4)};
  overflow: hidden;
  font-family: ${fonts.body};

  /* Narrow screens: sit above the dock instead of over it. */
  @media (max-width: 1000px) {
    bottom: ${DOCK_HEIGHT + 8}px;
  }
`

export const Video = styled.video`
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  background: ${colors.ink};
  transform: scaleX(-1);

  &[hidden] {
    display: none;
  }
`

export const PanelBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
`

export const Status = styled.p`
  margin: 0;
  font-family: ${fonts.mono};
  font-size: 12px;
`

/** Position, size and ring change every frame, so they are inline styles. */
export const Cursor = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1500;
  pointer-events: none;
`

export const Ring = styled.div`
  position: absolute;
  width: 44px;
  height: 44px;
  margin: -22px 0 0 -22px;
  border-radius: 50%;
  mask: radial-gradient(circle, transparent 16px, #000 17px);
  -webkit-mask: radial-gradient(circle, transparent 16px, #000 17px);
`

export const Dot = styled.div`
  position: absolute;
  width: 24px;
  height: 24px;
  margin: -12px 0 0 -12px;
  border-radius: 50%;
  background: ${colors.accent};
  border: 2px solid ${colors.ink};
  /* Keeps the cursor visible over the dark top bar and games. */
  box-shadow: 0 0 0 2px ${colors.paper};
`

export const Hint = styled.span<{ $left: boolean; $above: boolean }>`
  position: absolute;
  ${({ $above }) => ($above ? 'bottom: 18px;' : 'top: 18px;')}
  ${({ $left }) => ($left ? 'right: 8px;' : 'left: 8px;')}
  padding: 4px 8px;
  white-space: nowrap;
  background: ${colors.ink};
  color: ${colors.paper};
  border-radius: 6px;
  font-family: ${fonts.mono};
  font-size: 11px;
`

export const Gestures = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 8px 16px;
  margin: 0 0 16px;

  dt {
    font-weight: 500;
  }
  dd {
    margin: 0;
  }
`
