import styled from 'styled-components'

const Banner = styled.div`
  flex-shrink: 0;
  padding: 4px 12px;
  background: #ed6c02;
  color: #fff;
  font-size: 13px;
  text-align: center;
`

/** Visible warning on a published build that still has placeholder content. */
export function ExemploBanner({ show }: { show: boolean }) {
  if (!show) return null
  return <Banner role="status">Conteúdo de exemplo — edite src/data/perfil.ts</Banner>
}
