import { useEffect, useRef, useState } from 'react'
import { Toolbar, IconButton, Typography, Tooltip } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import ChatIcon from '@mui/icons-material/Chat'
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
}

export function MenuBar({ openApp, clockOpen, setClockOpen }: MenuBarProps) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [contactAnchor, setContactAnchor] = useState<HTMLElement | null>(null)
  const contactButton = useRef<HTMLButtonElement>(null)
  const [value, setValue] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setValue(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])
  const time = value.toTimeString().split(' ')[0]

  const closeMenu = () => setMenuAnchor(null)
  const go = (id: AppId) => () => {
    closeMenu()
    openApp(id)
  }

  return (
    <S.MenuBar position="static">
      <Toolbar variant="dense">
        <IconButton edge="start" color="inherit" aria-label="Menu" sx={{ mr: 2 }} onClick={(e) => setMenuAnchor(e.currentTarget)}>
          <MenuIcon />
        </IconButton>
        <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={closeMenu}>
          <MenuItem onClick={go('sobre')}>Sobre mim</MenuItem>
          <MenuItem onClick={go('projetos')}>Projetos</MenuItem>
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
        <Typography variant="h6" color="inherit" component="div">
          TK System
        </Typography>
        <Tooltip title="Clique para abrir o relógio">
          <S.Date variant="text" onClick={() => setClockOpen(!clockOpen)}>{time}</S.Date>
        </Tooltip>
        <S.ContactButton
          ref={contactButton}
          color="inherit"
          variant="outlined"
          size="small"
          startIcon={<ChatIcon />}
          aria-label="Fale comigo"
          onClick={() => setContactAnchor(contactButton.current)}
        >
          <span className="label">Fale comigo</span>
        </S.ContactButton>
        <ContactMenu contatos={perfil.contatos} anchorEl={contactAnchor} onClose={() => setContactAnchor(null)} />
      </Toolbar>
    </S.MenuBar>
  )
}
