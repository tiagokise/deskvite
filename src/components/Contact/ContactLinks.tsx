import { Button, Stack } from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import type { Contatos } from '../../data/perfil'
import { contactLinks } from './contact'
import { contactIcons, linkTarget } from './icons'
import { useCopyEmail } from './useCopyEmail'

/** Contact links as an inline row of buttons (e.g. at the end of a project). */
export function ContactLinks({ contatos }: { contatos: Contatos }) {
  const { copy, snackbar } = useCopyEmail(contatos.email)
  return (
    <Stack direction="row" flexWrap="wrap" gap={1}>
      <Button variant="contained" size="small" startIcon={<ContentCopyIcon />} onClick={() => void copy()} data-needs-mouse>
        Copiar e-mail
      </Button>
      {contactLinks(contatos).map((l) => (
        <Button key={l.id} variant="outlined" size="small" startIcon={contactIcons[l.id]} href={l.href} {...linkTarget(l.href)}>
          {l.label}
        </Button>
      ))}
      {snackbar}
    </Stack>
  )
}
