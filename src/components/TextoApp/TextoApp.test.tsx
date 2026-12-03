// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeAll, beforeEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import TextoEditor from './TextoEditor'
import { TextoApp } from './TextoApp'
import { STORAGE_KEY } from './texto'

beforeAll(() => {
  // ProseMirror asks for layout APIs that jsdom doesn't implement.
  const rect = () => ({ x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) })
  const empty = () => Object.assign([], { item: () => null }) as unknown as DOMRectList
  Range.prototype.getBoundingClientRect = rect as () => DOMRect
  Range.prototype.getClientRects = empty
  Element.prototype.getClientRects = empty
  document.elementFromPoint = () => null
})

let root: Root
let el: HTMLDivElement
beforeEach(() => localStorage.clear())
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})
function mount(ui: JSX.Element) {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  act(() => root.render(ui))
}
const button = (label: string) => el.querySelector(`button[aria-label="${label}"]`) as HTMLElement | null
const editorText = () => el.querySelector('[contenteditable="true"]')?.textContent ?? ''

describe('TextoEditor', () => {
  it('mostra a barra com Negrito, Itálico e Baixar', () => {
    mount(<TextoEditor />)
    expect(el.querySelector('[role="toolbar"]')).not.toBeNull()
    expect(button('Negrito')).not.toBeNull()
    expect(button('Itálico')).not.toBeNull()
    expect(button('Baixar')).not.toBeNull()
  })

  it('abre com o texto de boas-vindas quando não há nada salvo', () => {
    mount(<TextoEditor />)
    expect(editorText()).toContain('Bloco de notas')
  })

  it('abre com o texto salvo', () => {
    localStorage.setItem(STORAGE_KEY, '<p>meu rascunho</p>')
    mount(<TextoEditor />)
    expect(editorText()).toContain('meu rascunho')
  })

  it('Limpar esvazia e salva', () => {
    localStorage.setItem(STORAGE_KEY, '<p>meu rascunho</p>')
    mount(<TextoEditor />)
    act(() => (button('Limpar tudo') as HTMLElement).click())
    expect(editorText()).not.toContain('meu rascunho')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('<p></p>')
  })
})

describe('TextoApp', () => {
  it('aberto carrega o editor', async () => {
    mount(<TextoApp isOpen onClose={() => undefined} />)
    for (let i = 0; i < 50 && !el.querySelector('[contenteditable="true"]'); i++) {
      await act(() => new Promise((r) => setTimeout(r, 20)))
    }
    expect(el.querySelector('[contenteditable="true"]')).not.toBeNull()
  })
})
