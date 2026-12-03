import styled from 'styled-components'
import { MOBILE, colors, fonts, hardShadow, paperBackground } from '../../styles/theme'

export const Loading = styled.div`
  display: grid;
  place-items: center;
  flex: 1;
  width: 100%;
  height: 100%;
`

export const Layout = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
  min-width: 0;
  min-height: 0;
`

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  border-bottom: 2px solid ${colors.ink};
  background: ${colors.paper};
  flex-shrink: 0;

  /* Phones: one scrollable row so the canvas keeps its height. */
  ${MOBILE} {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: thin;
  }
`

export const Group = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`

export const Spacer = styled.span`
  flex: 1;
  min-width: 8px;
`

export const ColorWell = styled.label`
  position: relative;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid ${colors.ink};
  box-shadow: ${hardShadow(2)};
  cursor: pointer;
  flex-shrink: 0;

  &:focus-within {
    outline: 2px solid ${colors.accent};
    outline-offset: 2px;
  }
`

export const ColorInput = styled.input`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
`

export const Swatches = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 18px);
  gap: 4px;
  flex-shrink: 0;
`

export const Swatch = styled.button`
  width: 18px;
  height: 18px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid ${colors.ink};
  cursor: pointer;

  &[aria-pressed='true'] {
    outline: 2px solid ${colors.ink};
    outline-offset: 2px;
  }
  &:focus-visible {
    outline: 2px solid ${colors.accent};
    outline-offset: 2px;
  }
`

export const WidthPreview = styled.span`
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: ${colors.white};
  border: 1.5px solid ${colors.dot};
  flex-shrink: 0;

  > span {
    display: block;
    border-radius: 50%;
    border: 1px solid ${colors.ink};
    box-sizing: border-box;
  }
`

export const PopoverLabel = styled.div`
  font-family: ${fonts.mono};
  font-size: 12px;
  margin-bottom: 4px;
`

export const Stage = styled.div<{ $fixedPage?: boolean }>`
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  ${({ $fixedPage }) => ($fixedPage ? paperBackground : `background-color: ${colors.white};`)}

  > div {
    line-height: 0;
    ${({ $fixedPage }) => ($fixedPage ? `border: 2px solid ${colors.ink}; box-shadow: ${hardShadow(6)};` : '')}
  }
  canvas {
    cursor: crosshair;
  }
`

export const EmojiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 44px);
  gap: 4px;
  padding: 4px 8px;
`

export const EmojiButton = styled.button`
  font-size: 28px;
  line-height: 1;
  padding: 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  &:hover,
  &:focus-visible {
    background: ${colors.paper};
  }
`
