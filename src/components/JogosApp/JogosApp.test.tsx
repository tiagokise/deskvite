// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { JogosApp } from './JogosApp'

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

const cards = () => Array.from(el.querySelectorAll<HTMLElement>('[data-testid="jogo-card"]'))
const voltar = () => el.querySelector('button[aria-label="Voltar aos jogos"]') as HTMLElement

describe('JogosApp', () => {
  it('fechado não renderiza iframe', () => {
    mount(false)
    expect(el.querySelector('iframe')).toBeNull()
  })

  it('aberto lista os sete jogos, sem carregar nenhum jogo', () => {
    mount()
    expect(cards().map((c) => c.querySelector('h3')?.textContent)).toEqual(['Colheita', 'Tiro ao alvo', 'Canhão', 'Goleiro', 'Robô Laser', 'Rebatedor', 'Joquempô'])
    expect(el.querySelector('iframe')).toBeNull()
    expect(el.querySelector('a[aria-label="Abrir em nova aba"]')).toBeNull()
  })

  it.each([
    [0, 'Colheita', 'https://colheita-psi.vercel.app'],
    [1, 'Tiro ao alvo', 'https://barraca-de-tiro.vercel.app'],
    [2, 'Canhão', 'https://canhao-ten.vercel.app'],
    [3, 'Goleiro', 'https://goleiro-two.vercel.app'],
    [4, 'Robô Laser', 'https://robo-laser.vercel.app'],
    [5, 'Rebatedor', 'https://rebatedor.vercel.app'],
    [6, 'Joquempô', 'https://joquempo.vercel.app'],
  ])('clicar no cartão %i abre %s na janela, com câmera liberada', (i, titulo, url) => {
    mount()
    act(() => cards()[i].click())
    const iframe = el.querySelector('iframe') as HTMLIFrameElement
    expect(iframe.getAttribute('src')).toBe(url)
    expect(iframe.getAttribute('title')).toBe(titulo)
    expect(iframe.getAttribute('allow')).toContain('camera')
    expect(document.getElementById('jogos-title')?.textContent).toBe(titulo)
    const link = el.querySelector('a[aria-label="Abrir em nova aba"]') as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe(url)
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it('Voltar aos jogos recebe o foco e volta para a lista', () => {
    mount()
    act(() => cards()[0].click())
    expect(document.activeElement).toBe(voltar())
    act(() => voltar().click())
    expect(el.querySelector('iframe')).toBeNull()
    expect(cards()).toHaveLength(7)
  })

  it('fechar e reabrir volta para a lista', () => {
    mount()
    act(() => cards()[1].click())
    render(false)
    render(true)
    expect(el.querySelector('iframe')).toBeNull()
    expect(cards()).toHaveLength(7)
  })

  it('fechar sai da tela cheia', () => {
    const exit = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => document.documentElement })
    Object.defineProperty(document, 'exitFullscreen', { configurable: true, value: exit })
    mount()
    act(() => cards()[0].click())
    exit.mockClear()
    render(false)
    expect(exit).toHaveBeenCalled()
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => null })
  })
})
