import styled from 'styled-components'
import { perfil } from '../../data/perfil'
import { MOBILE, colors, fonts } from '../../styles/theme'
import type { AppId } from '../../containers/Home/apps'

const Column = styled.div`
  position: absolute;
  left: 20px;
  top: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  z-index: 1;

  ${MOBILE} {
    display: none;
  }
`

const Icon = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 76px;
  padding: 6px 2px;
  border: none;
  background: none;
  border-radius: 8px;
  cursor: pointer;
  color: ${colors.ink};
  font-family: ${fonts.mono};
  font-size: 12px;
  text-decoration: none;

  &:hover,
  &:focus-visible {
    background: rgba(26, 26, 26, 0.08);
  }
  &:focus-visible {
    outline: 2px solid ${colors.accent};
  }
`

const Folder = styled.span<{ $color: string }>`
  position: relative;
  width: 48px;
  height: 38px;
  background: ${({ $color }) => $color};
  border: 2px solid ${colors.ink};
  border-radius: 4px 10px 4px 4px;

  &::before {
    content: '';
    position: absolute;
    left: -2px;
    top: -8px;
    width: 20px;
    height: 8px;
    background: ${({ $color }) => $color};
    border: 2px solid ${colors.ink};
    border-bottom: none;
    border-radius: 4px 4px 0 0;
  }
`

const Sheet = styled.span`
  display: grid;
  place-items: center;
  width: 36px;
  height: 46px;
  background: ${colors.white};
  border: 2px solid ${colors.ink};
  border-radius: 2px 10px 2px 2px;
  font-size: 10px;
  font-weight: 500;
`

/** Folder icons on the desk; a single click opens (works on touch too). */
export function DesktopIcons({ openApp }: { openApp: (id: AppId) => void }) {
  return (
    <Column aria-label="Ícones da mesa">
      <Icon type="button" onClick={() => openApp('projetos')}>
        <Folder $color={colors.yellow} aria-hidden="true" />
        Projetos
      </Icon>
      <Icon type="button" onClick={() => openApp('jogos')}>
        <Folder $color={colors.mint} aria-hidden="true" />
        Jogos
      </Icon>
      <Icon as="a" href={perfil.curriculo} download>
        <Sheet aria-hidden="true">PDF</Sheet>
        Currículo
      </Icon>
      <Icon type="button" onClick={() => openApp('paint')}>
        <Folder $color={colors.lilac} aria-hidden="true" />
        Pintura
      </Icon>
      <Icon type="button" onClick={() => openApp('texto')}>
        <Sheet aria-hidden="true" style={{ fontFamily: fonts.display, fontSize: 15 }}>Aa</Sheet>
        Texto
      </Icon>
    </Column>
  )
}
