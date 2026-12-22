// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import type { ReactElement } from 'react'
import type { PaintApi } from '../PaintApp/paint/useFabricCanvas'
import { PaintToolbar } from '../PaintApp/PaintToolbar'
import { ContactLinks } from '../Contact/ContactLinks'
import { ToolButton } from '../ToolButton/ToolButton'
import { needsMouse } from './pageActions'

/** Real components, so a new control the browser blocks for simulated clicks is easy to add here. */
let root: Root
let el: HTMLDivElement
function render(node: ReactElement) {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  act(() => root.render(node))
}
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})
const labelled = (label: string) => document.querySelector(`button[aria-label^="${label}"], input[aria-label^="${label}"]`)
const api = { tool: 'brush', color: '#000000', brushWidth: 8, canUndo: true, canRedo: true } as unknown as PaintApi

describe('controles que só o mouse aciona', () => {
  it('Pintura: seletor de cor, inserir imagem e espessura avisam; as amostras de cor não', () => {
    render(<PaintToolbar api={api} />)
    expect(needsMouse(labelled('Escolher cor'))).toBe(true)
    expect(needsMouse(labelled('Inserir imagem'))).toBe(true)
    expect(needsMouse(labelled('Cor #FFFFFF'))).toBe(false)
    act(() => (labelled('Espessura do pincel') as HTMLElement).click())
    expect(needsMouse(document.querySelector('.MuiSlider-root'))).toBe(true)
  })

  it('Contato: e-mail e telefone abrem outro programa, então avisam', () => {
    render(<ContactLinks contatos={{ email: 'a@b.co', telefone: '5511986166687', linkedin: 'https://l.co', github: 'https://g.co' }} />)
    const links = Array.from(el.querySelectorAll('a'))
    expect(links.map((a) => a.protocol)).toEqual(['mailto:', 'tel:', 'https:', 'https:'])
    expect(links.map(needsMouse)).toEqual([true, true, true, true])
  })

  it('ToolButton repassa needsMouse', () => {
    render(<ToolButton label="Link" needsMouse onClick={() => undefined}>x</ToolButton>)
    expect(needsMouse(labelled('Link'))).toBe(true)
  })
})
