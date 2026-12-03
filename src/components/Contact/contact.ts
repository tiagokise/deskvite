import type { Contatos } from '../../data/perfil'

export type ContactLink = { id: 'email' | 'linkedin' | 'github' | 'whatsapp'; label: string; href: string }

/** Direct contact links in display order; WhatsApp only when filled in. */
export function contactLinks(c: Contatos): ContactLink[] {
  return [
    { id: 'email', label: 'Enviar e-mail', href: `mailto:${c.email}` },
    { id: 'linkedin', label: 'LinkedIn', href: c.linkedin },
    { id: 'github', label: 'GitHub', href: c.github },
    ...(c.whatsapp ? [{ id: 'whatsapp' as const, label: 'WhatsApp', href: `https://wa.me/${c.whatsapp}` }] : []),
  ]
}

type CopyDeps = { clipboard?: Pick<Clipboard, 'writeText'>; openUrl?: (url: string) => void }

/**
 * Copies the e-mail; if the clipboard is unavailable or denied (e.g. plain HTTP),
 * opens the mail client instead so the click never does nothing.
 */
export async function copyEmail(email: string, deps: CopyDeps = {}): Promise<'copied' | 'opened-mailto'> {
  const clipboard = 'clipboard' in deps ? deps.clipboard : typeof navigator !== 'undefined' ? navigator.clipboard : undefined
  const openUrl = deps.openUrl ?? ((url: string) => window.location.assign(url))
  try {
    if (!clipboard) throw new Error('clipboard unavailable')
    await clipboard.writeText(email)
    return 'copied'
  } catch {
    openUrl(`mailto:${email}`)
    return 'opened-mailto'
  }
}
