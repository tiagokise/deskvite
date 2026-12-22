// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import Home from './Home'

beforeAll(() => {
  // MUI's useMediaQuery needs matchMedia, which jsdom lacks.
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
})

let root: Root
let el: HTMLDivElement
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})
function mount() {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  act(() => root.render(<Home />))
}
const dialogTitle = () => {
  const d = Array.from(el.querySelectorAll('[role="dialog"]')).find((x) => !x.closest('[hidden]'))
  return d ? document.getElementById(d.getAttribute('aria-labelledby') ?? '')?.textContent : null
}

describe('Home', () => {
  it('ao carregar, a janela Sobre mim está aberta', () => {
    mount()
    expect(dialogTitle()).toBe('Sobre mim')
  })

  it('botão Projetos do dock abre Projetos e fecha Sobre mim', () => {
    mount()
    act(() => (el.querySelector('[aria-label="Projetos"]') as HTMLElement).click())
    expect(el.querySelectorAll('[role="dialog"]')).toHaveLength(1)
    expect(dialogTitle()).toBe('Projetos')
  })

  it('dock tem rótulo visível Jogos e abre a janela Jogos', () => {
    mount()
    const dock = el.querySelector('nav[aria-label="Dock"]') as HTMLElement
    const jogos = Array.from(dock.querySelectorAll('button')).find((b) => b.textContent?.includes('Jogos')) as HTMLElement
    act(() => jogos.click())
    expect(dialogTitle()).toBe('Jogos')
    expect(el.querySelectorAll('[data-testid="jogo-card"]')).toHaveLength(3)
  })

  it('dock Texto abre a janela Texto', () => {
    mount()
    act(() => (el.querySelector('nav[aria-label="Dock"] button[aria-label="Texto"]') as HTMLElement).click())
    expect(dialogTitle()).toBe('Texto')
  })

  it.each([
    ['Relógio', 'Relógio'],
    ['Fundos', 'Fundos'],
    ['Pintura', 'Pintura'],
  ])('dock %s abre a janela padrão "%s"', (botao, titulo) => {
    mount()
    act(() => (el.querySelector(`nav[aria-label="Dock"] button[aria-label="${botao}"]`) as HTMLElement).click())
    const visiveis = Array.from(el.querySelectorAll('[role="dialog"]')).filter((d) => !d.closest('[hidden]'))
    expect(visiveis).toHaveLength(1)
    expect(dialogTitle()).toBe(titulo)
    expect(visiveis[0].querySelector('button[aria-label="Fechar"]')).not.toBeNull()
  })

  it('relógio do menu abre a janela Relógio', () => {
    mount()
    act(() => (el.querySelector('button[title="Abrir o relógio"]') as HTMLElement).click())
    expect(dialogTitle()).toBe('Relógio')
  })

  it('Fundos: escolher uma foto marca a opção e Papel volta ao padrão', () => {
    mount()
    act(() => (el.querySelector('nav[aria-label="Dock"] button[aria-label="Fundos"]') as HTMLElement).click())
    const opcoes = () => Array.from(el.querySelectorAll('[role="dialog"] button[aria-pressed]')) as HTMLButtonElement[]
    expect(opcoes()[0].getAttribute('aria-pressed')).toBe('true') // Papel
    act(() => opcoes()[2].click())
    expect(opcoes()[2].getAttribute('aria-pressed')).toBe('true')
    expect(opcoes()[0].getAttribute('aria-pressed')).toBe('false')
    act(() => opcoes()[0].click())
    expect(opcoes()[0].getAttribute('aria-pressed')).toBe('true')
  })

  it('ícone Projetos da mesa abre Projetos', () => {
    mount()
    const mesa = el.querySelector('[aria-label="Ícones da mesa"]') as HTMLElement
    const projetos = Array.from(mesa.querySelectorAll('button')).find((b) => b.textContent?.includes('Projetos')) as HTMLElement
    act(() => projetos.click())
    expect(dialogTitle()).toBe('Projetos')
  })

  it('não mostra disponibilidade para vagas (sem post-it nem texto)', () => {
    mount()
    expect(el.querySelector('[data-testid="post-it"]')).toBeNull()
    expect(el.textContent).not.toContain('presencial')
  })

  it('Ver projetos dentro de Sobre mim troca para Projetos', () => {
    mount()
    const ver = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Ver projetos')) as HTMLElement
    act(() => ver.click())
    expect(dialogTitle()).toBe('Projetos')
  })

  describe('Usar a mão', () => {
    const setCamera = (value: unknown) =>
      Object.defineProperty(navigator, 'mediaDevices', { value, configurable: true })
    afterEach(() => { setCamera(undefined) })
    const handButton = () => el.querySelector('[aria-label="Usar a mão"]') as HTMLElement | null

    it('sem câmera no navegador não há botão', () => {
      setCamera(undefined)
      mount()
      expect(handButton()).toBeNull()
    })

    it('com câmera, o botão abre a explicação sem pedir a câmera', () => {
      const getUserMedia = vi.fn()
      setCamera({ getUserMedia })
      mount()
      act(() => handButton()?.click())
      expect(document.body.textContent).toContain('Ligar câmera')
      expect(getUserMedia).not.toHaveBeenCalled()
    })
  })
})
