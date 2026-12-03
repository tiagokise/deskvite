import { describe, it, expect } from 'vitest'
import { buildHeadTags, resolveBaseUrl } from './meta'
import type { Site } from './perfil'

const s: Site = { url: '', titulo: 'Tiago', descricao: 'Desc', exemplo: false }

describe('resolveBaseUrl', () => {
  it('usa a url do site sem barra final', () => {
    expect(resolveBaseUrl('https://a.app/', undefined)).toBe('https://a.app')
  })
  it('cai para o host da Vercel', () => {
    expect(resolveBaseUrl('', 'x.vercel.app')).toBe('https://x.vercel.app')
  })
  it('null sem nenhum dos dois', () => {
    expect(resolveBaseUrl('', undefined)).toBeNull()
  })
})

describe('buildHeadTags', () => {
  it('og:image absoluto e og:url com base', () => {
    const html = buildHeadTags(s, 'https://a.app')
    expect(html).toContain('property="og:image" content="https://a.app/og.png"')
    expect(html).toContain('property="og:url" content="https://a.app"')
    expect(html).toContain('<title>Tiago</title>')
    expect(html).toContain('name="twitter:card" content="summary_large_image"')
  })
  it('og:image relativo e sem og:url sem base', () => {
    const html = buildHeadTags(s, null)
    expect(html).toContain('property="og:image" content="/og.png"')
    expect(html).not.toContain('og:url')
  })
  it('escapa html', () => {
    const html = buildHeadTags({ ...s, titulo: 'A & "B" <c>' }, null)
    expect(html).toContain('<title>A &amp; &quot;B&quot; &lt;c&gt;</title>')
  })
})
