/**
 * Browsers ignore or block simulated clicks on these: new tabs, other programs (mail, phone),
 * file and color pickers, and anything inside another site's iframe. `data-needs-mouse` marks
 * the rest (fullscreen, clipboard, native prompts, sliders).
 */
const NEEDS_MOUSE = [
  '[data-needs-mouse]',
  '[target="_blank"]',
  'a[href^="mailto:"]',
  'a[href^="tel:"]',
  'iframe',
  'input[type="file"]',
  'input[type="color"]',
].join(', ')
const CONTROL = 'button, a, input, [role="menuitem"], [role="button"]'

export const needsMouse = (target: Element | null): boolean => !!target?.closest(NEEDS_MOUSE)

/** Clicks whatever is at (x, y), in window pixels. */
export function clickAt(x: number, y: number): 'clicked' | 'needs-mouse' | 'none' {
  const element = document.elementFromPoint(x, y)
  if (!element) return 'none'
  if (needsMouse(element)) return 'needs-mouse'
  // Outside a control the element itself gets the click, which is how MUI menus close.
  const target = element.closest(CONTROL) ?? element
  if (target.matches(':disabled, [aria-disabled="true"]')) return 'none'
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y }))
  return 'clicked'
}

/** Scrolls the closest scrollable area at (x, y). */
export function scrollAt(x: number, y: number, dyPx: number): void {
  for (let el = document.elementFromPoint(x, y); el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el)
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
      el.scrollTop += dyPx
      return
    }
  }
}
