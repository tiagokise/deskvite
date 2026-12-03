// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeAll } from 'vitest'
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
  const d = el.querySelector('[role="dialog"]')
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

  it('Ver projetos dentro de Sobre mim troca para Projetos', () => {
    mount()
    const ver = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Ver projetos')) as HTMLElement
    act(() => ver.click())
    expect(dialogTitle()).toBe('Projetos')
  })
})
