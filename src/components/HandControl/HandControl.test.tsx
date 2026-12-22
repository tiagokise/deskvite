// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { HandControl } from './HandControl'
import type { ControllerDeps, HandError } from './controller'
import type { GestureOutput } from './gestures'

let root: Root
let el: HTMLDivElement
let deps: ControllerDeps
const start = vi.fn(async () => undefined)
const stop = vi.fn()
const onOpenChange = vi.fn()
const onCloseApp = vi.fn()
const createController = (d: ControllerDeps) => {
  deps = d
  return { start, stop }
}

function render(open: boolean) {
  act(() =>
    root.render(
      <HandControl open={open} onOpenChange={onOpenChange} onCloseApp={onCloseApp} createController={createController} />
    )
  )
}
const button = (name: string) =>
  Array.from(document.querySelectorAll('button')).find((b) => b.textContent === name) as HTMLButtonElement
const click = (name: string) => act(() => button(name).click())
const cursor = () => document.querySelector('[data-hand-cursor]')
const frame = (o: Partial<GestureOutput> = {}) =>
  act(() => deps.onFrame({ cursor: { x: 0.5, y: 0.5 }, pinching: false, fistProgress: 0, action: null, ...o }))

beforeEach(() => {
  ;[start, stop, onOpenChange, onCloseApp].forEach((f) => f.mockClear())
  document.elementFromPoint = () => null
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})
function turnOn() {
  render(true)
  click('Ligar câmera')
  render(false)
}

describe('HandControl', () => {
  it('abrir a explicação não liga a câmera', () => {
    render(true)
    expect(document.body.textContent).toContain(
      'O vídeo é processado no seu navegador e não é enviado nem gravado.'
    )
    expect(start).not.toHaveBeenCalled()
    click('Agora não')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(start).not.toHaveBeenCalled()
  })

  it('Ligar câmera inicia uma vez, com o vídeo do painel, e fecha a explicação', () => {
    turnOn()
    expect(start).toHaveBeenCalledTimes(1)
    expect(start).toHaveBeenCalledWith(document.querySelector('video'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    act(() => deps.onStatus({ kind: 'searching' }))
    expect(document.querySelector('[role="status"]')?.textContent).toBe('Procurando sua mão')
    act(() => deps.onStatus({ kind: 'tracking' }))
    expect(document.querySelector('[role="status"]')?.textContent).toBe('Mão detectada')
  })

  it('já ligada, pedir a explicação de novo não reinicia nem abre a explicação depois', async () => {
    turnOn()
    onOpenChange.mockClear()
    render(true)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(start).toHaveBeenCalledTimes(1)
    // Let the dialog's exit transition finish before checking it stayed closed.
    await act(() => new Promise<void>((resolve) => { setTimeout(resolve, 400) }))
    expect(button('Ligar câmera')).toBeUndefined()
  })

  it('Desligar para e remove painel e cursor', () => {
    turnOn()
    frame()
    expect(cursor()).not.toBeNull()
    click('Desligar')
    expect(stop).toHaveBeenCalled()
    expect(document.querySelector('video')).toBeNull()
    expect(cursor()).toBeNull()
  })

  it.each<[HandError, string]>([
    ['denied', 'A câmera foi bloqueada. Libere o acesso nas permissões do navegador.'],
    ['no-camera', 'Nenhuma câmera encontrada.'],
    ['busy', 'A câmera está em uso por outro programa.'],
    ['load-failed', 'Não foi possível carregar o reconhecimento da mão.'],
    ['disconnected', 'A câmera foi desconectada.'],
  ])('erro %s mostra seu texto e Tentar de novo reinicia', (error, text) => {
    turnOn()
    act(() => deps.onStatus({ kind: 'error', error }))
    expect(document.querySelector('[role="status"]')?.textContent).toBe(text)
    click('Tentar de novo')
    expect(start).toHaveBeenCalledTimes(2)
  })

  it('ação close chama onCloseApp', () => {
    turnOn()
    frame({ action: { type: 'close' } })
    expect(onCloseApp).toHaveBeenCalledTimes(1)
  })

  it('ação click clica no elemento sob o cursor', () => {
    turnOn()
    const target = document.createElement('button')
    const onClick = vi.fn()
    target.onclick = onClick
    document.body.appendChild(target)
    const at = vi.fn(() => target)
    document.elementFromPoint = at
    frame({ cursor: { x: 1, y: 0 }, action: { type: 'click' } })
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(at).toHaveBeenCalledWith(window.innerWidth - 1, 1)
    target.remove()
  })

  it('mostra o aviso sobre um alvo que exige mouse', () => {
    turnOn()
    frame()
    expect(cursor()?.textContent).toBe('')
    const target = document.createElement('button')
    target.setAttribute('data-needs-mouse', '')
    document.elementFromPoint = () => target
    frame()
    expect(cursor()?.textContent).toBe('Use o mouse para este botão')
    document.elementFromPoint = () => document.createElement('iframe')
    frame()
    expect(cursor()?.textContent).toBe('Use o mouse aqui')
  })

  it('desmontar para o controlador', () => {
    turnOn()
    act(() => root.render(null))
    expect(stop).toHaveBeenCalled()
  })
})
