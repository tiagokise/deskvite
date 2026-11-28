// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot } from 'react-dom/client'
import { PaintLoadBoundary } from './PaintLoadBoundary'

let shouldThrow = true
function Flaky() {
  if (shouldThrow) throw new Error('Failed to fetch dynamically imported module')
  return <p>editor ok</p>
}

describe('PaintLoadBoundary', () => {
  it('shows a retry message inside the window instead of blanking the desktop, and retries', () => {
    const el = document.createElement('div')
    const root = createRoot(el)
    const origError = console.error
    console.error = () => undefined // silence React's expected error log
    let retried = 0
    act(() => root.render(<PaintLoadBoundary onRetry={() => { retried++ }}><Flaky /></PaintLoadBoundary>))
    console.error = origError
    expect(el.textContent).toContain('Não foi possível carregar a Pintura')
    shouldThrow = false
    act(() => { (el.querySelector('button') as HTMLButtonElement).click() })
    expect(retried).toBe(1) // parent recreates the lazy import (React caches a failed one)
    expect(el.textContent).toContain('editor ok')
    act(() => root.unmount())
  })
})
