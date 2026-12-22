import { ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import type { Contatos } from '../../data/perfil'
import { contactLinks } from './contact'
import { contactIcons, linkTarget } from './icons'
import { useCopyEmail } from './useCopyEmail'

type ContactMenuProps = {
  contatos: Contatos
  /** Element the menu opens from; `null` keeps it closed. */
  anchorEl: HTMLElement | null
  onClose: () => void
}

export function ContactMenu({ contatos, anchorEl, onClose }: ContactMenuProps) {
  const { copy, snackbar } = useCopyEmail(contatos.email)
  return (
    <>
      <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
        <MenuItem
          data-needs-mouse
          onClick={() => {
            onClose()
            void copy()
          }}
        >
          <ListItemIcon><ContentCopyIcon fontSize="small" /></ListItemIcon>
          <ListItemText primary="Copiar e-mail" secondary={contatos.email} />
        </MenuItem>
        {contactLinks(contatos).map((l) => (
          <MenuItem key={l.id} component="a" href={l.href} {...linkTarget(l.href)} onClick={onClose}>
            <ListItemIcon>{contactIcons[l.id]}</ListItemIcon>
            <ListItemText primary={l.label} />
          </MenuItem>
        ))}
      </Menu>
      {snackbar}
    </>
  )
}
