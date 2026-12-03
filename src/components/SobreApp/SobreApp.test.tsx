// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import type { ReactElement } from 'react'
import { AppWindow } from '../AppWindow/AppWindow'
import { SobreApp } from './SobreApp'
import { perfil } from '../../data/perfil'

let root: Root | null = null
let el: HTMLDivElement
function render(ui: ReactElement) {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  const r = root
  act(() => r.render(ui))
}
afterEach(() => {
  act(() => root?.unmount())
  el?.remove()
  root = null
})
const button = (text: string) =>
  Array.from(el.querySelectorAll('button, a')).find((b) => b.textContent?.includes(text)) as HTMLElement

describe('AppWindow', () => {
  it('fechado não renderiza nada', () => {
    render(<AppWindow id="x" title="X" isOpen={false} onClose={() => undefined}>oi</AppWindow>)
    expect(el.innerHTML).toBe('')
  })

  it('aberto tem role dialog rotulado pelo título e recebe foco', () => {
    render(<AppWindow id="x" title="Janela X" isOpen onClose={() => undefined}>oi</AppWindow>)
    const dialog = el.querySelector('[role="dialog"]') as HTMLElement
    const labelId = dialog.getAttribute('aria-labelledby') ?? ''
    expect(document.getElementById(labelId)?.textContent).toBe('Janela X')
    expect(document.activeElement).toBe(dialog)
  })
})

describe('AppWindow nome de arquivo', () => {
  it('mostra o nome de arquivo decorativo sem mudar o rótulo', () => {
    render(<AppWindow id="x" title="Sobre mim" filename="sobre-mim.txt" isOpen onClose={() => undefined}>oi</AppWindow>)
    const deco = Array.from(el.querySelectorAll('[aria-hidden="true"]')).find((n) => n.textContent === 'sobre-mim.txt')
    expect(deco).toBeTruthy()
    const dialog = el.querySelector('[role="dialog"]') as HTMLElement
    expect(document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')?.textContent).toBe('Sobre mim')
  })
})

describe('SobreApp', () => {
  it('mostra nome, cargo e os três botões', () => {
    render(<SobreApp isOpen onClose={() => undefined} onVerProjetos={() => undefined} />)
    expect(el.textContent).toContain(perfil.nome)
    expect(el.textContent).toContain(perfil.cargo)
    expect(button('Ver projetos')).toBeTruthy()
    expect(button('Entrar em contato')).toBeTruthy()
    const cv = button('Baixar currículo')
    expect(cv.getAttribute('href')).toBe('/curriculo.pdf')
    expect(cv.hasAttribute('download')).toBe(true)
  })

  it('Ver projetos chama onVerProjetos e Fechar chama onClose', () => {
    let ver = 0
    let fechar = 0
    render(<SobreApp isOpen onClose={() => fechar++} onVerProjetos={() => ver++} />)
    act(() => button('Ver projetos').click())
    act(() => (el.querySelector('[aria-label="Fechar"]') as HTMLElement).click())
    expect(ver).toBe(1)
    expect(fechar).toBe(1)
  })
})
