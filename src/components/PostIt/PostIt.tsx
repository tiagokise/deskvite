import styled from 'styled-components'
import { MOBILE, colors, fonts, hardShadow } from '../../styles/theme'

const Note = styled.aside`
  position: absolute;
  right: 28px;
  top: 28px;
  width: 170px;
  padding: 12px;
  background: ${colors.yellow};
  border: 2px solid ${colors.ink};
  box-shadow: ${hardShadow(4)};
  transform: rotate(2deg);
  font-size: 13px;
  line-height: 1.45;
  z-index: 1;

  ${MOBILE} {
    display: none;
  }
`

const Tag = styled.div`
  font-family: ${fonts.mono};
  font-size: 11px;
  margin-bottom: 4px;
`

/** Sticky note with availability; renders nothing without text. */
export function PostIt({ texto }: { texto?: string }) {
  if (!texto) return null
  return (
    <Note data-testid="post-it">
      <Tag>disponível para vagas</Tag>
      {texto}
    </Note>
  )
}
