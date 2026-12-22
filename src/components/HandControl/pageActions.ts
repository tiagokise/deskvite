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

/** New-tab links that a pinch may open too — see openLink. */
const HAND_LINK = 'a[data-hand-link]'

export const needsMouse = (target: Element | null): boolean =>
  !!target?.closest(NEEDS_MOUSE) && !target.closest(HAND_LINK)

/**
 * Tries a new tab, like the mouse. Popup blockers usually refuse it without a real click; then
 * the link opens in this tab, which they never block.
 */
function openLink(link: HTMLAnchorElement, click: () => void) {
  // "noopener" would make window.open return null even on success, so cut the tie by hand.
  const tab = window.open(link.href, '_blank')
  if (tab) {
    tab.opener = null
    return
  }
  const { target } = link
  link.target = '_self'
  click()
  link.target = target
}

/** Clicks whatever is at (x, y), in window pixels. */
export function clickAt(x: number, y: number): 'clicked' | 'needs-mouse' | 'none' {
  const element = document.elementFromPoint(x, y)
  if (!element) return 'none'
  if (needsMouse(element)) return 'needs-mouse'
  // Outside a control the element itself gets the click, which is how MUI menus close.
  const target = element.closest(CONTROL) ?? element
  if (target.matches(':disabled, [aria-disabled="true"]')) return 'none'
  const click = () =>
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y }))
  if (target instanceof HTMLAnchorElement && target.matches(HAND_LINK)) openLink(target, click)
  else click()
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
