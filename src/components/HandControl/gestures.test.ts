import { describe, it, expect } from 'vitest'
import { initialGestureState, stepGesture, type GestureOutput } from './gestures'
import { fist, hand, open, pinch } from './testHand'
import type { HandFrame } from './types'

function run(frames: [HandFrame | null, number][]): GestureOutput[] {
  let state = initialGestureState()
  return frames.map(([frame, now]) => {
    const next = stepGesture(state, frame, now)
    state = next.state
    return next.output
  })
}
const actions = (out: GestureOutput[]) => out.map((o) => o.action).filter(Boolean)

describe('stepGesture', () => {
  it('pinça curta clica uma vez, só ao soltar', () => {
    const out = run([[open(), 0], [pinch(), 50], [pinch(), 100], [open(), 150]])
    expect(out[2].action).toBeNull()
    expect(out[3].action).toEqual({ type: 'click' })
    expect(actions(out)).toHaveLength(1)
  })
  it('tremor entre os limites não solta a pinça', () => {
    expect(actions(run([[open(), 0], [pinch(), 50], [hand({ ratio: 0.32 }), 100], [pinch(), 150]]))).toEqual([])
  })
  it('o cursor não se move durante a pinça', () => {
    const out = run([[open(), 0], [pinch({ x: 0.5 }), 50], [pinch({ x: 0.55 }), 100]])
    expect(out[2].cursor).toEqual(out[1].cursor)
  })
  it('pinça para cima desce o conteúdo e não clica ao soltar', () => {
    const out = run([[open(), 0], [pinch({ y: 0.6 }), 50], [pinch({ y: 0.5 }), 100], [open({ y: 0.5 }), 150]])
    const found = actions(out)
    expect(found).toHaveLength(1)
    expect(found[0]).toMatchObject({ type: 'scroll' })
    expect((found[0] as { dy: number }).dy).toBeGreaterThan(0)
  })
  it('punho por 1 s fecha uma vez', () => {
    const out = run([[fist(), 0], [fist(), 500], [fist(), 1000], [fist(), 2500]])
    expect(out[1].fistProgress).toBeCloseTo(0.5)
    expect(actions(out)).toEqual([{ type: 'close' }])
  })
  it('abrir a mão antes de 1 s cancela o punho', () => {
    expect(actions(run([[fist(), 0], [fist(), 900], [open(), 950], [fist(), 1000], [fist(), 1500]]))).toEqual([])
  })
  it('abrir a mão depois do punho não clica', () => {
    expect(actions(run([[fist(), 0], [pinch(), 300], [open(), 350]]))).toEqual([])
  })
  it('perder a mão por 100 ms mantém a pinça', () => {
    expect(actions(run([[open(), 0], [pinch(), 50], [null, 150], [open(), 200]]))).toEqual([{ type: 'click' }])
  })
  it('perder a mão por mais de 200 ms cancela sem clicar e esconde o cursor', () => {
    const out = run([[open(), 0], [pinch(), 50], [null, 100], [null, 301], [open(), 350]])
    expect(out[3].cursor).toBeNull()
    expect(actions(out)).toEqual([])
  })
  it('as bordas da área ativa alcançam as bordas da tela', () => {
    expect(run([[open({ x: 0.2, y: 0.2 }), 0]])[0].cursor).toEqual({ x: 0, y: 0 })
    expect(run([[open({ x: 0.9, y: 0.9 }), 0]])[0].cursor).toEqual({ x: 1, y: 1 })
  })
  it('ao soltar a pinça, o clique fica onde o cursor estava parado', () => {
    const out = run([[open(), 0], [pinch(), 50], [open({ x: 0.55 }), 100]])
    expect(out[2].action).toEqual({ type: 'click' })
    expect(out[2].cursor).toEqual(out[1].cursor)
  })
  it('mão que já aparece em pinça não clica ao abrir', () => {
    expect(actions(run([[pinch(), 0], [open(), 50]]))).toEqual([])
  })
  it('fechar o punho a partir da pinça cancela o clique', () => {
    expect(actions(run([[open(), 0], [pinch(), 50], [fist(), 100], [open(), 200]]))).toEqual([])
  })
  it('pinça para baixo sobe o conteúdo', () => {
    const [a] = actions(run([[open(), 0], [pinch({ y: 0.5 }), 50], [pinch({ y: 0.6 }), 100]]))
    expect((a as { dy: number }).dy).toBeCloseTo(-0.1 / 0.6)
  })
})
