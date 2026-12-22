// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { clickAt, needsMouse, scrollAt } from './pageActions'

/** jsdom has no layout: say which element is under the cursor. */
function pointAt(selector: string | null) {
  document.elementFromPoint = () => (selector ? document.querySelector(selector) : null)
}
const onClick = vi.fn((e: Event) => e.preventDefault())
function render(html: string) {
  document.body.innerHTML = html
}
beforeEach(() => {
  onClick.mockClear()
  document.body.onclick = onClick
})

describe('clickAt', () => {
  it('clica no botão quando o alvo é o ícone SVG dentro dele', () => {
    render('<button><svg><path /></svg></button>')
    pointAt('path')
    expect(clickAt(10, 20)).toBe('clicked')
    expect(onClick).toHaveBeenCalledTimes(1)
    const event = onClick.mock.calls[0][0] as MouseEvent
    expect(event.target).toBe(document.querySelector('button'))
    expect([event.clientX, event.clientY]).toEqual([10, 20])
  })
  it('fora de um controle, clica no próprio elemento (fecha menus)', () => {
    render('<div id="backdrop"></div>')
    pointAt('#backdrop')
    expect(clickAt(1, 1)).toBe('clicked')
    expect((onClick.mock.calls[0][0] as MouseEvent).target).toBe(document.querySelector('#backdrop'))
  })
  it.each([
    ['link em nova aba', '<a href="https://x.co" target="_blank"><i>x</i></a>', 'i'],
    ['data-needs-mouse', '<button data-needs-mouse><i>x</i></button>', 'i'],
    ['iframe', '<iframe></iframe>', 'iframe'],
  ])('%s não é clicado', (_, html, target) => {
    render(html)
    pointAt(target)
    expect(needsMouse(document.querySelector(target))).toBe(true)
    expect(clickAt(1, 1)).toBe('needs-mouse')
    expect(onClick).not.toHaveBeenCalled()
  })
  it.each(['<button disabled><i>x</i></button>', '<a role="button" aria-disabled="true"><i>x</i></a>'])(
    'controle desabilitado não é clicado: %s',
    (html) => {
      render(html)
      pointAt('i')
      expect(clickAt(1, 1)).toBe('none')
      expect(onClick).not.toHaveBeenCalled()
    }
  )
  it('ponto vazio devolve none', () => {
    pointAt(null)
    expect(clickAt(-1, -1)).toBe('none')
  })
})

describe('scrollAt', () => {
  const sized = (selector: string, scrollHeight: number, clientHeight: number) => {
    const el = document.querySelector(selector) as HTMLElement
    Object.defineProperties(el, { scrollHeight: { value: scrollHeight }, clientHeight: { value: clientHeight } })
    return el
  }
  it('rola o ancestral rolável mais próximo', () => {
    render('<div id="a" style="overflow-y:auto"><div id="b" style="overflow-y:auto"><div id="c" style="overflow-y:auto"><p>x</p></div></div></div>')
    const outer = sized('#a', 900, 100)
    const inner = sized('#b', 900, 100)
    sized('#c', 100, 100) // scrollable style, but nothing to scroll
    pointAt('p')
    scrollAt(1, 1, 40)
    expect(inner.scrollTop).toBe(40)
    expect(outer.scrollTop).toBe(0)
  })
  it('sem ancestral rolável não lança erro', () => {
    render('<p>x</p>')
    pointAt('p')
    expect(() => scrollAt(1, 1, 40)).not.toThrow()
  })
})
