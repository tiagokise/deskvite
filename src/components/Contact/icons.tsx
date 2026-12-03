import EmailIcon from '@mui/icons-material/Email'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import GitHubIcon from '@mui/icons-material/GitHub'
import PhoneIcon from '@mui/icons-material/Phone'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import type { ContactLink } from './contact'

export const contactIcons: Record<ContactLink['id'], JSX.Element> = {
  email: <EmailIcon fontSize="small" />,
  telefone: <PhoneIcon fontSize="small" />,
  linkedin: <LinkedInIcon fontSize="small" />,
  github: <GitHubIcon fontSize="small" />,
  whatsapp: <WhatsAppIcon fontSize="small" />,
}

/** Opens in a new tab for web links; mailto and tel stay in place. */
export const linkTarget = (href: string) =>
  href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {}
