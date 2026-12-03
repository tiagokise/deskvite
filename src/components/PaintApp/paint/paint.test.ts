import { describe, it, expect } from 'vitest'
import { createHistory } from './history'
import { PAGE_SIZES, fitScale } from './pageSizes'
import { fitImageScale, isImageFile } from './imageFit'
import { shortcutAction } from './shortcuts'

describe('createHistory', () => {
  it('undoes and redoes', () => {
    const h = createHistory(30); h.reset('a'); h.push('b'); h.push('c')
    expect(h.undo()).toBe('b'); expect(h.undo()).toBe('a'); expect(h.undo()).toBeNull()
    expect(h.redo()).toBe('b')
  })
  it('clears redo on new push', () => {
    const h = createHistory(30); h.reset('a'); h.push('b'); h.undo(); h.push('x')
    expect(h.canRedo()).toBe(false)
  })
  it('drops oldest past the limit', () => {
    const h = createHistory(30); h.reset('s0')
    for (let i = 1; i <= 40; i++) h.push(`s${i}`)
    let last: string | null = null, steps = 0
    while (h.canUndo()) { last = h.undo(); steps++ }
    expect(steps).toBe(30); expect(last).toBe('s10')
  })
})

describe('pageSizes', () => {
  it('has the six sizes with exact dimensions', () => {
    expect(PAGE_SIZES.map(p => [p.id, p.width, p.height])).toEqual([
      ['fit', undefined, undefined], ['square', 1080, 1080], ['landscape', 1920, 1080],
      ['portrait', 1080, 1920], ['a4-portrait', 1240, 1754], ['a4-landscape', 1754, 1240],
    ])
  })
  it('fits a landscape page into a smaller container', () => {
    expect(fitScale({ width: 1920, height: 1080 }, { width: 992, height: 1000 }, 16)).toBeCloseTo(0.5)
  })
  it('never upscales', () => {
    expect(fitScale({ width: 100, height: 100 }, { width: 2000, height: 2000 })).toBe(1)
  })
  it('returns 1 for a hidden (0x0) container', () => {
    expect(fitScale({ width: 1080, height: 1080 }, { width: 0, height: 0 })).toBe(1)
  })
})

describe('imageFit', () => {
  it('scales a huge photo to 60% of the page', () => {
    expect(fitImageScale({ width: 6000, height: 4000 }, { width: 1920, height: 1080 })).toBeCloseTo(0.162)
  })
  it('does not upscale small images', () => {
    expect(fitImageScale({ width: 50, height: 50 }, { width: 1920, height: 1080 })).toBe(1)
  })
  it('accepts only image mime types', () => {
    expect(isImageFile({ type: 'image/png' })).toBe(true)
    expect(isImageFile({ type: 'application/pdf' })).toBe(false)
    expect(isImageFile({ type: '' })).toBe(false)
  })
})

describe('shortcutAction', () => {
  const k = (key: string, mods: Partial<{ ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }> = {}) =>
    ({ key, ctrlKey: false, metaKey: false, shiftKey: false, ...mods })
  const idle = { isEditingText: false, targetIsInput: false }
  it('maps keys', () => {
    expect(shortcutAction(k('Delete'), idle)).toBe('delete')
    expect(shortcutAction(k('Backspace'), idle)).toBe('delete')
    expect(shortcutAction(k('z', { metaKey: true }), idle)).toBe('undo')
    expect(shortcutAction(k('z', { ctrlKey: true, shiftKey: true }), idle)).toBe('redo')
    expect(shortcutAction(k('Z', { metaKey: true, shiftKey: true }), idle)).toBe('redo')
    expect(shortcutAction(k('a'), idle)).toBeNull()
  })
  it('ignores everything while typing', () => {
    expect(shortcutAction(k('Backspace'), { isEditingText: true, targetIsInput: false })).toBeNull()
    expect(shortcutAction(k('z', { metaKey: true }), { isEditingText: false, targetIsInput: true })).toBeNull()
  })
})

import { isFullscreenSupported } from './fullscreen'

describe('isFullscreenSupported', () => {
  it('follows document.fullscreenEnabled', () => {
    expect(isFullscreenSupported({ fullscreenEnabled: true } as Document)).toBe(true)
    expect(isFullscreenSupported({ fullscreenEnabled: false } as Document)).toBe(false)
    expect(isFullscreenSupported({} as Document)).toBe(false)
  })
})

import { createSerialQueue } from './serialQueue'
import { encodeTarget } from './imageFit'

describe('createSerialQueue (undo race)', () => {
  it('applies restores in request order even when the first is slower', async () => {
    const q = createSerialQueue()
    const applied: string[] = []
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    q.run(async () => { await wait(30); applied.push('B (slow image)') })
    q.run(async () => { await wait(1); applied.push('A (fast)') })
    expect(q.pending()).toBe(2)
    await q.idle()
    expect(applied).toEqual(['B (slow image)', 'A (fast)'])
    expect(q.pending()).toBe(0)
  })
  it('keeps going after a task rejects', async () => {
    const q = createSerialQueue()
    const applied: string[] = []
    q.run(async () => { throw new Error('bad snapshot') })
    q.run(async () => { applied.push('next') })
    await q.idle()
    expect(applied).toEqual(['next'])
  })
})

describe('encodeTarget (photo downscale on insert)', () => {
  it('re-encodes a huge photo at 2× its displayed size, capped by the page', () => {
    const t = encodeTarget({ width: 6000, height: 4000 }, { width: 1920, height: 1080 })
    // displayed ≈ 0.162 × 6000 = 972 wide → encoded ≈ 1944 wide, capped to page width 1920
    expect(t.width).toBe(1620)
    expect(t.height).toBe(1080)
    expect(t.width * t.displayScale).toBeCloseTo(6000 * 0.162, 0)
  })
  it('keeps small images untouched', () => {
    expect(encodeTarget({ width: 50, height: 40 }, { width: 1920, height: 1080 })).toEqual({ width: 50, height: 40, displayScale: 1 })
  })
})
