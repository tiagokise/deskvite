import { describe, it, expect } from 'vitest'
import { initialGestureState, stepGesture, type GestureOutput } from './gestures'
import { fist, hand, open, pinch } from './testHand'
import type { HandFrame } from './types'

type Frame = [HandFrame | null, number]

function run(frames: Frame[]): GestureOutput[] {
  let state = initialGestureState()
  return frames.map(([frame, now]) => {
    const next = stepGesture(state, frame, now)
    state = next.state
    return next.output
  })
}
const actions = (out: GestureOutput[]) => out.map((o) => o.action).filter(Boolean)
const last = (out: GestureOutput[]) => out[out.length - 1]

/** The same pose at ~30 fps from `from` until `to` (inclusive). */
function hold(frame: HandFrame | null, from: number, to: number): Frame[] {
  const frames: Frame[] = []
  for (let t = from; t <= to; t += 33) frames.push([frame, t])
  return frames
}
/** Open long enough for a pinch to count. */
const ready = hold(open(), 0, 200)

describe('pinça', () => {
  it('curta clica uma vez, só ao soltar', () => {
    const held = run([...ready, ...hold(pinch(), 233, 400)])
    expect(actions(held)).toEqual([])
    expect(last(held).pinching).toBe(true)
    expect(actions(run([...ready, ...hold(pinch(), 233, 400), ...hold(open(), 433, 700)]))).toEqual([{ type: 'click' }])
  })
  it('com os outros dedos dobrados também clica', () => {
    const curled = pinch({ folded: 'pinch' })
    expect(actions(run([...ready, ...hold(curled, 233, 500), ...hold(open(), 533, 700)]))).toEqual([{ type: 'click' }])
  })
  it('segurada por mais de 1 s com os outros dedos dobrados não fecha a janela', () => {
    expect(actions(run([...ready, ...hold(pinch({ folded: 'pinch' }), 233, 1800)]))).toEqual([])
  })
  it('soltar só até a mão relaxada (abertura 0,46 numa foto real) já clica', () => {
    expect(actions(run([...ready, ...hold(pinch(), 233, 400), ...hold(hand({ ratio: 0.46 }), 433, 600)]))).toEqual([
      { type: 'click' },
    ])
  })
  it('duas pinças seguidas são dois cliques', () => {
    const twice = [...ready, ...hold(pinch(), 233, 333), ...hold(open(), 366, 500), ...hold(pinch(), 533, 633), ...hold(open(), 666, 800)]
    expect(actions(run(twice))).toHaveLength(2)
  })
  it('tremor entre os limites não solta', () => {
    expect(actions(run([...ready, [pinch(), 233], ...hold(hand({ ratio: 0.33 }), 266, 500), [pinch(), 533]]))).toEqual([])
  })
  it('um quadro ruim aberto no meio não solta', () => {
    expect(actions(run([...ready, ...hold(pinch(), 233, 300), [open(), 333], ...hold(pinch(), 366, 500)]))).toEqual([])
  })
  it('um quadro ruim lido como punho no meio não perde o clique', () => {
    const noisy = [...ready, ...hold(pinch(), 233, 300), [fist(), 333] as Frame, ...hold(pinch(), 366, 400), ...hold(open(), 433, 600)]
    expect(actions(run(noisy))).toEqual([{ type: 'click' }])
  })
  it('o cursor fica parado do início da pinça até o clique', () => {
    const out = run([...ready, [pinch({ x: 0.5 }), 233], [pinch({ x: 0.55 }), 266], ...hold(open({ x: 0.55 }), 300, 400)])
    const click = out.findIndex((o) => o.action)
    expect(out[click].action).toEqual({ type: 'click' })
    expect(out[click].cursor).toEqual(out[ready.length].cursor)
  })
  it('mão que já aparece em pinça não clica ao abrir', () => {
    expect(actions(run([...hold(pinch(), 0, 200), ...hold(open(), 233, 500)]))).toEqual([])
  })
})

describe('rolagem', () => {
  it('pinça para cima desce o conteúdo e não clica ao soltar', () => {
    const out = run([...ready, [pinch({ y: 0.6 }), 233], [pinch({ y: 0.5 }), 266], ...hold(open({ y: 0.5 }), 300, 500)])
    expect(actions(out)).toHaveLength(1)
    const [scroll] = actions(out) as { type: string; dy: number }[]
    expect(scroll.type).toBe('scroll')
    expect(scroll.dy).toBeCloseTo(0.1 / 0.6)
  })
  it('pinça para baixo sobe o conteúdo', () => {
    const [scroll] = actions(run([...ready, [pinch({ y: 0.5 }), 233], [pinch({ y: 0.6 }), 266]])) as { dy: number }[]
    expect(scroll.dy).toBeCloseTo(-0.1 / 0.6)
  })
})

describe('punho', () => {
  it('por 1 s fecha uma vez', () => {
    const out = run([...ready, ...hold(fist(), 1000, 3500)])
    expect(actions(out)).toEqual([{ type: 'close' }])
    expect(last(run([...ready, ...hold(fist(), 1000, 1495)])).fistProgress).toBeCloseTo(0.5, 1)
  })
  it('abrir a mão antes de 1 s cancela', () => {
    expect(actions(run([...hold(fist(), 0, 900), ...hold(open(), 933, 1100), ...hold(fist(), 1133, 2000)]))).toEqual([])
  })
  it('um quadro ruim no meio não recomeça a contagem', () => {
    expect(actions(run([...hold(fist(), 0, 900), [open(), 933], ...hold(fist(), 966, 1100)]))).toEqual([{ type: 'close' }])
  })
  it('abrir a mão depois não clica, mesmo com um quadro ruim antes da pose de pinça', () => {
    const opening = [...hold(fist(), 0, 1100), [hand({ ratio: 0.45 }), 1133] as Frame, ...hold(pinch(), 1166, 1300), ...hold(open(), 1333, 1600)]
    expect(actions(run(opening))).toEqual([{ type: 'close' }])
  })
  it('fechar a mão passando por pinça não clica, mesmo com um quadro ruim', () => {
    expect(actions(run([...ready, ...hold(pinch(), 233, 300), [hand({ ratio: 0.45 }), 333], ...hold(fist(), 366, 700), ...hold(open(), 733, 1000)]))).toEqual([])
  })
})

describe('mão perdida', () => {
  it('por 100 ms mantém a pinça', () => {
    expect(actions(run([...ready, ...hold(pinch(), 233, 300), [null, 333], [null, 366], ...hold(open(), 400, 600)]))).toEqual([
      { type: 'click' },
    ])
  })
  it('por mais de 200 ms cancela sem clicar e esconde o cursor', () => {
    const lost = [...ready, ...hold(pinch(), 233, 300), ...hold(null, 333, 600)]
    expect(last(run(lost)).cursor).toBeNull()
    expect(actions(run([...lost, ...hold(open(), 633, 900)]))).toEqual([])
  })
  it('uma pausa longa entre quadros não conta como gesto segurado', () => {
    expect(actions(run([[fist(), 0], [fist(), 3000]]))).toEqual([])
    expect(actions(run([...ready, [pinch(), 233], ...hold(open(), 2500, 2700)]))).toEqual([])
  })
})

describe('cursor', () => {
  const WIDTH = 1440
  it('mão parada com tremor do modelo quase não mexe o cursor', () => {
    // Deterministic ±3 px noise on each knuckle, about what the lite model shows on a still hand.
    let seed = 7
    const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 6 - 3
    const frames = Array.from({ length: 120 }, (_, i): Frame => {
      const frame = open()
      return [{ ...frame, points: frame.points.map((p) => ({ x: p.x + noise(), y: p.y + noise() })) }, i * 33]
    })
    const xs = run(frames).slice(30).map((o) => o.cursor!.x * WIDTH)
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(3)
  })
  it('movimento amplo chega perto do destino em 200 ms', () => {
    const path = Array.from({ length: 10 }, (_, i): Frame => [open({ x: 0.3 + 0.04 * i }), 233 + i * 33])
    const out = run([...hold(open({ x: 0.3 }), 0, 200), ...path, ...hold(open({ x: 0.66 }), 563, 730)])
    const from = out[0].cursor!.x
    const to = run([[open({ x: 0.66 }), 0]])[0].cursor!.x
    expect((last(out).cursor!.x - from) / (to - from)).toBeGreaterThan(0.9)
  })
  it('as bordas da área ativa alcançam as bordas da tela', () => {
    const at = (x: number, y: number) => run([[open({ x, y }), 0]])[0].cursor!
    expect(at(0.15, 0.2).x).toBeCloseTo(0)
    expect(at(0.15, 0.2).y).toBeCloseTo(0)
    expect(at(0.9, 0.9)).toEqual({ x: 1, y: 1 })
  })
})
