// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot } from 'react-dom/client'
import { contactLinks, copyEmail } from './contact'
import { ContactMenu } from './ContactMenu'
import type { Contatos } from '../../data/perfil'

const contatos: Contatos = {
  email: 'a@b.co',
  linkedin: 'https://www.linkedin.com/in/x/',
  github: 'https://github.com/x',
}

describe('contactLinks', () => {
  it('sem whatsapp não inclui whatsapp', () => {
    expect(contactLinks(contatos).map((l) => l.id)).toEqual(['email', 'linkedin', 'github'])
  })
  it('com whatsapp gera link wa.me', () => {
    const wa = contactLinks({ ...contatos, whatsapp: '5511999999999' }).find((l) => l.id === 'whatsapp')
    expect(wa?.href).toBe('https://wa.me/5511999999999')
  })
  it('com telefone gera link tel: com o número formatado, logo após o e-mail', () => {
    const links = contactLinks({ ...contatos, telefone: '5511986166687' })
    expect(links.map((l) => l.id)).toEqual(['email', 'telefone', 'linkedin', 'github'])
    expect(links[1]).toMatchObject({ href: 'tel:+5511986166687', label: '(11) 98616-6687' })
  })
  it('telefone fixo (8 dígitos) também é formatado', () => {
    const tel = contactLinks({ ...contatos, telefone: '551132165432' }).find((l) => l.id === 'telefone')
    expect(tel?.label).toBe('(11) 3216-5432')
  })
  it('e-mail vira mailto', () => {
    expect(contactLinks(contatos)[0].href).toBe('mailto:a@b.co')
  })
})

describe('copyEmail', () => {
  it('copia quando clipboard funciona', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const openUrl = vi.fn()
    await expect(copyEmail('a@b.co', { clipboard: { writeText }, openUrl })).resolves.toBe('copied')
    expect(writeText).toHaveBeenCalledWith('a@b.co')
    expect(openUrl).not.toHaveBeenCalled()
  })
  it('cai para mailto quando clipboard rejeita', async () => {
    const openUrl = vi.fn()
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    await expect(copyEmail('a@b.co', { clipboard: { writeText }, openUrl })).resolves.toBe('opened-mailto')
    expect(openUrl).toHaveBeenCalledWith('mailto:a@b.co')
  })
  it('cai para mailto sem clipboard', async () => {
    const openUrl = vi.fn()
    await expect(copyEmail('a@b.co', { clipboard: undefined, openUrl })).resolves.toBe('opened-mailto')
    expect(openUrl).toHaveBeenCalledWith('mailto:a@b.co')
  })
})

describe('ContactMenu', () => {
  it('aberto mostra LinkedIn e GitHub com href corretos e sem WhatsApp', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const root = createRoot(el)
    act(() => root.render(<ContactMenu contatos={contatos} anchorEl={el} onClose={() => undefined} />))
    const hrefs = Array.from(document.body.querySelectorAll('a')).map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('https://www.linkedin.com/in/x/')
    expect(hrefs).toContain('https://github.com/x')
    expect(hrefs).toContain('mailto:a@b.co')
    expect(hrefs.some((h) => h?.includes('wa.me'))).toBe(false)
    expect(document.body.textContent).toContain('Copiar e-mail')
    // Browsers may refuse the clipboard on simulated clicks (hand control).
    expect(document.body.querySelector('[data-needs-mouse]')?.textContent).toContain('Copiar e-mail')
    act(() => root.unmount())
    el.remove()
  })
})
