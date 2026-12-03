import styled from 'styled-components'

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
  border: none;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  cursor: pointer;
  font: inherit;
  color: inherit;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: transform 0.15s, box-shadow 0.15s;

  &:hover,
  &:focus-visible {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
  }
`

/** 16:10 box so a slow or broken image doesn't collapse the layout. */
export const Image = styled.img`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  background: #999;
`

export const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
`

export const CardTitle = styled.h3`
  margin: 0;
  font-size: 1rem;
`

export const Text = styled.p`
  margin: 0;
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
  font-size: 1.4rem;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`

export const SectionTitle = styled.h4`
  margin: 8px 0 0;
  font-size: 0.95rem;
`

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`

export const DetailImage = styled(Image)`
  max-width: 560px;
  border-radius: 8px;
`
