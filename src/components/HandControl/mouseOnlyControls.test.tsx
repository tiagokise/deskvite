// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import type { ReactElement } from 'react'
import type { PaintApi } from '../PaintApp/paint/useFabricCanvas'
import { PaintToolbar } from '../PaintApp/PaintToolbar'
import { ContactLinks } from '../Contact/ContactLinks'
import { ToolButton } from '../ToolButton/ToolButton'
import { ProjetosApp } from '../ProjetosApp/ProjetosApp'
import { clickAt, needsMouse } from './pageActions'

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

  describe('Projeto: pinça em Ver online', () => {
    const link = (text: string) => Array.from(el.querySelectorAll('a')).find((a) => a.textContent === text) as HTMLAnchorElement
    /** Targets of the clicks that reached the link itself. */
    let targets: string[]
    function openProject() {
      render(<ProjetosApp isOpen onClose={() => undefined} projetos={[{
        id: 'a', titulo: 'A', resumo: '', problema: '', destaques: [], tecnologias: [], imagem: '/a.jpg', exemplo: false,
        links: { online: 'https://a.app/', codigo: 'https://g.co/a' },
      }]} />)
      act(() => (el.querySelector('[data-testid="projeto-card"]') as HTMLElement).click())
      const online = link('Ver online')
      targets = []
      online.addEventListener('click', (e) => { targets.push(online.target); e.preventDefault() })
      document.elementFromPoint = () => online.querySelector('svg')
    }
    afterEach(() => { vi.restoreAllMocks() })

    it('abre em nova aba, sem dar a ela acesso ao portfólio', () => {
      openProject()
      const tab = { opener: window } as unknown as Window
      const open = vi.spyOn(window, 'open').mockReturnValue(tab)
      expect(needsMouse(link('Ver online'))).toBe(false)
      expect(clickAt(1, 1)).toBe('clicked')
      expect(open).toHaveBeenCalledTimes(1)
      expect(open).toHaveBeenCalledWith('https://a.app/', '_blank')
      expect(tab.opener).toBeNull()
      expect(targets).toEqual([])
    })

    it('se o navegador bloquear a nova aba, abre na mesma; o mouse não muda', () => {
      openProject()
      vi.spyOn(window, 'open').mockReturnValue(null)
      expect(clickAt(1, 1)).toBe('clicked')
      link('Ver online').click() // mouse
      expect(targets).toEqual(['_self', '_blank'])
    })
  })

  it('ToolButton repassa needsMouse', () => {
    render(<ToolButton label="Link" needsMouse onClick={() => undefined}>x</ToolButton>)
    expect(needsMouse(labelled('Link'))).toBe(true)
  })
})
