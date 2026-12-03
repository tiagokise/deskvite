export const STORAGE_KEY = 'tk.texto'

export const WELCOME_HTML =
  '<h1>Bloco de notas</h1>' +
  '<p>Escreva o que quiser aqui. Use a barra acima para deixar em <strong>negrito</strong>, <em>itálico</em>, criar listas, títulos e links.</p>' +
  '<p>O texto fica salvo neste navegador, e você pode baixá-lo em .html ou .txt.</p>'

const defaultStorage = (): Storage | null => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null // access can throw when storage is blocked
  }
}

export function loadTexto(storage: Pick<Storage, 'getItem'> | null = defaultStorage()): string | null {
  try {
    return storage?.getItem(STORAGE_KEY) ?? null
  } catch {
    return null
  }
}

/** Best effort: private mode or a full quota just means the text isn't persisted. */
export function saveTexto(html: string, storage: Pick<Storage, 'setItem'> | null = defaultStorage()): void {
  try {
    storage?.setItem(STORAGE_KEY, html)
  } catch {
    // ignore
  }
}

const ALLOWED = ['http:', 'https:', 'mailto:']

/** Adds https:// when there's no scheme; refuses anything but http(s) and mailto. */
export function normalizeUrl(input: string): string | null {
  const value = input.trim()
  if (!value) return null
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(value)?.[1]
  if (!scheme) return `https://${value}`
  return ALLOWED.includes(`${scheme.toLowerCase()}:`) ? value : null
}

const escapeHtml = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Standalone HTML file for the "Baixar .html" option. */
export function buildHtmlDocument(bodyHtml: string, title: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<style>
  body { max-width: 70ch; margin: 3rem auto; padding: 0 1rem; font: 17px/1.65 Georgia, serif; color: #1a1a1a; }
  h1, h2 { line-height: 1.2; }
  blockquote { border-left: 3px solid #1a1a1a; margin-left: 0; padding-left: 1rem; color: #444; }
  a { color: #c2410c; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>
`
}
