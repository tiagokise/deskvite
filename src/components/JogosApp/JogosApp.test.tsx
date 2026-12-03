// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { JogosApp } from './JogosApp'
import { jogos } from '../../data/perfil'

let root: Root
let el: HTMLDivElement
function render(isOpen: boolean) {
  act(() => root.render(<JogosApp isOpen={isOpen} onClose={() => undefined} />))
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
  vi.restoreAllMocks()
})

describe('JogosApp', () => {
  it('fechado não renderiza iframe', () => {
    mount(false)
    expect(el.querySelector('iframe')).toBeNull()
  })

  it('aberto mostra iframe do ArcadeMania com título', () => {
    mount()
    const iframe = el.querySelector('iframe') as HTMLIFrameElement
    expect(iframe.getAttribute('src')).toBe(jogos.url)
    expect(iframe.getAttribute('title')).toBe('ArcadeMania')
  })

  it('link Abrir em nova aba aponta para o site', () => {
    mount()
    const link = el.querySelector('a[aria-label="Abrir em nova aba"]') as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe(jogos.url)
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it('fechar sai da tela cheia', () => {
    const exit = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => document.documentElement })
    Object.defineProperty(document, 'exitFullscreen', { configurable: true, value: exit })
    mount()
    exit.mockClear()
    render(false)
    expect(exit).toHaveBeenCalled()
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => null })
  })
})
