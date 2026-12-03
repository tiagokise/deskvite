import { describe, it, expect } from 'vitest'
import { STORAGE_KEY, buildHtmlDocument, loadTexto, normalizeUrl, saveTexto } from './texto'

const memory = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
}

describe('normalizeUrl', () => {
  it('adiciona https quando falta esquema', () => {
    expect(normalizeUrl('exemplo.com')).toBe('https://exemplo.com')
  })
  it('mantém mailto e http', () => {
    expect(normalizeUrl('mailto:a@b.co')).toBe('mailto:a@b.co')
    expect(normalizeUrl('http://a.com')).toBe('http://a.com')
  })
  it('recusa javascript:', () => {
    expect(normalizeUrl('javascript:alert(1)')).toBeNull()
    expect(normalizeUrl(' JavaScript:alert(1)')).toBeNull()
  })
  it('recusa vazio', () => {
    expect(normalizeUrl('   ')).toBeNull()
  })
})

describe('salvar e carregar', () => {
  it('sem storage devolve null', () => {
    expect(loadTexto(null)).toBeNull()
  })
  it('storage que falha não quebra', () => {
    const bad = { setItem: () => { throw new Error('quota') } }
    expect(() => saveTexto('<p>x</p>', bad)).not.toThrow()
  })
  it('ida e volta', () => {
    const s = memory()
    saveTexto('<p>oi</p>', s)
    expect(loadTexto(s)).toBe('<p>oi</p>')
    expect(s.getItem(STORAGE_KEY)).toBe('<p>oi</p>')
  })
})

describe('buildHtmlDocument', () => {
  it('escapa o título e inclui o corpo', () => {
    const html = buildHtmlDocument('<p>corpo</p>', 'A & <B>')
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(html).toContain('<title>A &amp; &lt;B&gt;</title>')
    expect(html).toContain('<p>corpo</p>')
    expect(html).toContain('lang="pt-BR"')
  })
})
