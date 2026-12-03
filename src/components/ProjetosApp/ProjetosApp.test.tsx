// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { ProjetosApp } from './ProjetosApp'
import type { Projeto } from '../../data/perfil'

const base: Omit<Projeto, 'id' | 'titulo' | 'links'> = {
  resumo: 'Resumo',
  problema: 'Problema resolvido',
  destaques: ['D1'],
  tecnologias: ['React'],
  imagem: '/projetos/x.jpg',
  exemplo: false,
}
const fixture: Projeto[] = [
  { ...base, id: 'a', titulo: 'Projeto A', links: { online: 'https://a.app', codigo: 'https://github.com/x/a' } },
  { ...base, id: 'b', titulo: 'Projeto B', links: {} },
]

let root: Root
let el: HTMLDivElement
function render(isOpen: boolean) {
  act(() => root.render(<ProjetosApp isOpen={isOpen} onClose={() => undefined} projetos={fixture} />))
}
function mount(isOpen = true) {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  render(isOpen)
}
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})
const cards = () => el.querySelectorAll('[data-testid="projeto-card"]')
const byText = (text: string) =>
  Array.from(el.querySelectorAll('button, a')).find((b) => b.textContent?.includes(text)) as HTMLElement | undefined
const openCard = (i: number) => act(() => (cards()[i] as HTMLElement).click())

describe('ProjetosApp', () => {
  it('grade mostra um card por projeto', () => {
    mount()
    expect(cards()).toHaveLength(2)
  })

  it('clicar no card abre o detalhe e Voltar retorna à grade', () => {
    mount()
    openCard(0)
    expect(cards()).toHaveLength(0)
    expect(el.textContent).toContain('Problema resolvido')
    act(() => (byText('Voltar') as HTMLElement).click())
    expect(cards()).toHaveLength(2)
  })

  it('detalhe mostra Ver online e Código com href do projeto', () => {
    mount()
    openCard(0)
    expect((byText('Ver online') as HTMLElement).getAttribute('href')).toBe('https://a.app')
    expect((byText('Código') as HTMLElement).getAttribute('href')).toBe('https://github.com/x/a')
  })

  it('projeto sem links não mostra Ver online nem Código', () => {
    mount()
    openCard(1)
    expect(byText('Ver online')).toBeUndefined()
    expect(byText('Código')).toBeUndefined()
    expect(el.querySelector('[href="undefined"]')).toBeNull()
  })

  it('abrir um projeto começa do topo e foca o Voltar', () => {
    mount()
    const content = () => el.querySelector('[role="dialog"] > div:last-child') as HTMLElement
    content().scrollTop = 500
    openCard(1)
    expect(content().scrollTop).toBe(0)
    expect(document.activeElement?.textContent).toContain('Voltar')
  })

  it('fechar e reabrir volta para a grade', () => {
    mount()
    openCard(0)
    render(false)
    render(true)
    expect(cards()).toHaveLength(2)
  })
})
