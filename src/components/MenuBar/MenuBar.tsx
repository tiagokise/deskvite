import { useEffect, useRef, useState } from 'react'
import { IconButton } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline'
import PanToolOutlinedIcon from '@mui/icons-material/PanToolOutlined'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { perfil } from '../../data/perfil'
import { ContactMenu } from '../Contact/ContactMenu'
import type { AppId } from '../../containers/Home/apps'
import * as S from './MenuBar.styles'

type MenuBarProps = {
  openApp: (id: AppId) => void
  clockOpen: boolean
  setClockOpen: (open: boolean) => void
  /** Opens the hand control explanation; omit it when the browser has no camera support. */
  onHandControl?: () => void
}

const LINKS: { id: AppId; label: string }[] = [
  { id: 'sobre', label: 'Sobre mim' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'jogos', label: 'Jogos' },
]

/** "qua 3 dez · 15:42" */
export function formatClock(d: Date): string {
  const weekday = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
  const month = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return `${weekday} ${d.getDate()} ${month} · ${time}`
}

export function MenuBar({ openApp, clockOpen, setClockOpen, onHandControl }: MenuBarProps) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [contactAnchor, setContactAnchor] = useState<HTMLElement | null>(null)
  const contactButton = useRef<HTMLButtonElement>(null)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(interval)
  }, [])

  const closeMenu = () => setMenuAnchor(null)
  const go = (id: AppId) => () => {
    closeMenu()
    openApp(id)
  }

  return (
    <S.MenuBar>
      <IconButton edge="start" aria-label="Menu" onClick={(e) => setMenuAnchor(e.currentTarget)} sx={{ color: 'inherit' }}>
        <MenuIcon />
      </IconButton>
      <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={closeMenu}>
        {LINKS.map((l) => (
          <MenuItem key={l.id} onClick={go(l.id)}>{l.label}</MenuItem>
        ))}
        <MenuItem onClick={go('texto')}>Texto</MenuItem>
        <MenuItem component="a" href={perfil.curriculo} download onClick={closeMenu}>Baixar currículo</MenuItem>
        <MenuItem
          onClick={() => {
            closeMenu()
            setContactAnchor(contactButton.current)
          }}
        >
          Fale comigo
        </MenuItem>
      </Menu>
      <S.Logo>
        TK<S.LogoDot aria-hidden="true">●</S.LogoDot>system
      </S.Logo>
      <S.Links>
        {LINKS.map((l) => (
          <S.Link key={l.id} type="button" onClick={() => openApp(l.id)}>
            {l.label}
          </S.Link>
        ))}
      </S.Links>
      <S.Clock type="button" title="Abrir o relógio" onClick={() => setClockOpen(!clockOpen)}>
        {formatClock(now)}
      </S.Clock>
      {onHandControl && (
        <S.HandButton type="button" aria-label="Usar a mão" onClick={onHandControl}>
          <PanToolOutlinedIcon sx={{ fontSize: 15 }} />
          <span className="label">Usar a mão</span>
        </S.HandButton>
      )}
      <S.ContactButton ref={contactButton} type="button" aria-label="Fale comigo" onClick={() => setContactAnchor(contactButton.current)}>
        <ChatBubbleOutlineIcon sx={{ fontSize: 16 }} />
        <span className="label">Fale comigo</span>
      </S.ContactButton>
      <ContactMenu contatos={perfil.contatos} anchorEl={contactAnchor} onClose={() => setContactAnchor(null)} />
    </S.MenuBar>
  )
}
