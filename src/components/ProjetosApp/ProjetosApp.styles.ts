import styled from 'styled-components'
import { colors, fonts, hardShadow } from '../../styles/theme'

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
`

export const Card = styled.button`
  display: flex;
  flex-direction: column;
  text-align: left;
  padding: 0;
  border: 2px solid ${colors.ink};
  border-radius: 8px;
  overflow: hidden;
  background: ${colors.white};
  cursor: pointer;
  font: inherit;
  color: inherit;
  box-shadow: ${hardShadow(4)};

  @media (prefers-reduced-motion: no-preference) {
    transition: transform 120ms ease-out, box-shadow 120ms ease-out;
  }

  &:hover,
  &:focus-visible {
    transform: translate(-2px, -2px);
    box-shadow: ${hardShadow(6)};
  }
  &:focus-visible {
    outline: 2px solid ${colors.accent};
    outline-offset: 3px;
  }
`

/** 16:10 box so a slow or broken image doesn't collapse the layout. */
export const Image = styled.img`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  object-position: top;
  background: #e8e2d6;
  border-bottom: 2px solid ${colors.ink};
`

export const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
`

export const CardTitle = styled.h3`
  margin: 0;
  font-family: ${fonts.display};
  font-weight: 500;
  font-size: 1.15rem;
`

export const Text = styled.p`
  margin: 0;
  overflow-wrap: anywhere;
  line-height: 1.5;
  font-size: 0.9rem;
`

export const Detail = styled.article`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 760px;
  margin: 0 auto;
`

export const DetailTitle = styled.h3`
  margin: 0;
  font-family: ${fonts.display};
  font-weight: 500;
  font-size: 1.75rem;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`

export const SectionTitle = styled.h4`
  margin: 8px 0 0;
  font-family: ${fonts.mono};
  font-weight: 500;
  font-size: 0.8rem;
  text-transform: lowercase;
`

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`

export const DetailImage = styled(Image)`
  max-width: 560px;
  border: 2px solid ${colors.ink};
  border-radius: 8px;
  box-shadow: ${hardShadow(4)};
`
