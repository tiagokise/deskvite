import styled from 'styled-components'
import { colors, fonts, paperBackground } from '../../styles/theme'

export const Face = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin: -20px;
  padding: 28px 20px 24px;
  ${paperBackground}

  .react-clock__face {
    background: ${colors.white};
    border: 2px solid ${colors.ink};
    box-shadow: 4px 4px 0 ${colors.ink};
  }
  .react-clock__mark__body,
  .react-clock__hand__body {
    background-color: ${colors.ink};
  }
  .react-clock__second-hand__body {
    background-color: ${colors.accent};
  }
`

export const Time = styled.div`
  margin-top: 18px;
  font-family: ${fonts.display};
  font-weight: 500;
  font-size: 2.2rem;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: ${colors.ink};
`

export const DateLine = styled.div`
  font-family: ${fonts.mono};
  font-size: 0.8rem;
  color: ${colors.text2};
  text-transform: lowercase;
`
