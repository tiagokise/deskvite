import styled from 'styled-components'
import { MOBILE, colors, fonts, hardShadow, paperBackground } from '../../styles/theme'

export const Intro = styled.p`
  margin: 0 0 14px;
  font-family: ${fonts.mono};
  font-size: 0.8rem;
  color: ${colors.text2};
`

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 16px;
  padding: 0 6px 6px 0; /* room for the hard shadow */

  ${MOBILE} {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
`

export const Option = styled.button`
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 0;
  border: 2px solid ${colors.ink};
  border-radius: 6px;
  background: ${colors.white};
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  color: ${colors.ink};

  img {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 10;
    object-fit: cover;
    border-bottom: 2px solid ${colors.ink};
  }

  &:hover,
  &:focus-visible {
    box-shadow: ${hardShadow(4)};
  }
  &:focus-visible {
    outline: 2px solid ${colors.accent};
    outline-offset: 2px;
  }
  &[aria-pressed='true'] {
    box-shadow: ${hardShadow(4)};
    outline: 3px solid ${colors.accent};
    outline-offset: 2px;
  }
  /* Focus must stay visible on the selected option too. */
  &[aria-pressed='true']:focus-visible {
    outline: 3px solid ${colors.ink};
    outline-offset: 4px;
  }
`

export const Paper = styled.span`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  border-bottom: 2px solid ${colors.ink};
  ${paperBackground}
`

export const Caption = styled.span`
  padding: 6px 10px;
  font-family: ${fonts.mono};
  font-size: 0.75rem;
`

export const Check = styled.span`
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: ${colors.accent};
  border: 2px solid ${colors.ink};
  color: ${colors.ink};
  font-size: 16px;
`
