import type { Site } from './perfil'

/**
 * Base URL for absolute share links (LinkedIn/WhatsApp need an absolute og:image).
 * Prefers the URL in the data file, then the host Vercel provides at build time.
 */
export function resolveBaseUrl(siteUrl: string, vercelHost: string | undefined): string | null {
  const url = siteUrl.trim().replace(/\/+$/, '')
  if (url) return url
  if (vercelHost) return `https://${vercelHost}`
  return null
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** `<title>` plus description, Open Graph and Twitter tags for `index.html`. */
export function buildHeadTags(s: Site, base: string | null): string {
  const title = escapeHtml(s.titulo)
  const desc = escapeHtml(s.descricao)
  const image = escapeHtml(`${base ?? ''}/og.png`)
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${desc}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    ...(base ? [`<meta property="og:url" content="${escapeHtml(base)}" />`] : []),
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join('\n    ')
}
