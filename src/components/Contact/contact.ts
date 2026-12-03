import type { Contatos } from '../../data/perfil'

export type ContactLink = { id: 'email' | 'telefone' | 'linkedin' | 'github' | 'whatsapp'; label: string; href: string }

/** "5511986166687" → "(11) 98616-6687"; "551132165432" → "(11) 3216-5432". */
export function formatTelefone(digits: string): string {
  const local = digits.replace(/^55/, '')
  const ddd = local.slice(0, 2)
  const num = local.slice(2)
  return `(${ddd}) ${num.slice(0, -4)}-${num.slice(-4)}`
}

/** Direct contact links in display order; phone and WhatsApp only when filled in. */
export function contactLinks(c: Contatos): ContactLink[] {
  return [
    { id: 'email', label: 'Enviar e-mail', href: `mailto:${c.email}` },
    ...(c.telefone ? [{ id: 'telefone' as const, label: formatTelefone(c.telefone), href: `tel:+${c.telefone}` }] : []),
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
