import styled from 'styled-components'
import { colors, fonts } from '../../styles/theme'

export const Layout = styled.div`
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 24px;
  align-items: start;

  @media (max-width: 599px) {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }
`

export const Photo = styled.img`
  width: 160px;
  height: 160px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid ${colors.ink};
  background: #e8e2d6;
`

export const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`

export const Name = styled.p`
  margin: 0;
  font-family: ${fonts.display};
  font-weight: 500;
  font-size: 2rem;
  line-height: 1.1;
`

export const Role = styled.p`
  margin: 0;
  font-family: ${fonts.mono};
  font-size: 0.9rem;
`

export const Meta = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: ${colors.text2};
`

export const Summary = styled.p`
  margin: 4px 0;
  line-height: 1.55;
  overflow-wrap: anywhere;
`

export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;

  @media (max-width: 599px) {
    justify-content: center;
  }
`

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;

  @media (max-width: 599px) {
    justify-content: center;
  }
`
