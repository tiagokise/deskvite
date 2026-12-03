// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { AppWindow } from './AppWindow'

let root: Root
let el: HTMLDivElement
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})
function render(isOpen: boolean, keepMounted?: boolean) {
  act(() => root.render(<AppWindow id="w" title="Janela" isOpen={isOpen} onClose={() => undefined} keepMounted={keepMounted}><p data-testid="c">conteúdo</p></AppWindow>))
}

describe('AppWindow keepMounted', () => {
  it('sem keepMounted, fechar desmonta o conteúdo', () => {
    el = document.createElement('div'); document.body.appendChild(el); root = createRoot(el)
    render(true); render(false)
    expect(el.querySelector('[data-testid="c"]')).toBeNull()
  })
  it('com keepMounted, fechar só esconde e preserva o mesmo nó', () => {
    el = document.createElement('div'); document.body.appendChild(el); root = createRoot(el)
    render(true, true)
    const node = el.querySelector('[data-testid="c"]')
    render(false, true)
    const dialog = el.querySelector('[role="dialog"]') as HTMLElement
    expect(dialog.hidden).toBe(true)
    expect(el.querySelector('[data-testid="c"]')).toBe(node)
    render(true, true)
    expect(dialog.hidden).toBe(false)
  })
})
