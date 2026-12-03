import styled from 'styled-components'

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
  border: 4px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  background: #999;
`

export const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`

export const Name = styled.h1`
  margin: 0;
  font-size: 1.75rem;
  line-height: 1.2;
`

export const Role = styled.p`
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: rgb(25, 118, 210);
`

export const Meta = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: #444;
`

export const Summary = styled.p`
  margin: 4px 0;
  line-height: 1.5;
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
