# Pintura com Fabric.js — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `react-painter` in the Pintura app with a Fabric.js editor offering brush, eraser, text, image upload, shapes, emoji stickers, undo/redo, clear, PNG save, page sizes and fullscreen.

**Architecture:** `PaintApp` stays the eager window shell (open/close, fullscreen button). The Fabric part lives in `PaintCanvas.tsx`, loaded with `React.lazy` the first time the app opens and kept mounted afterwards so drawings survive close/reopen. All Fabric state and actions go through one hook, `useFabricCanvas`; pure logic (history, page fit, image fit, key guards) lives in small framework-free modules with unit tests.

**Tech Stack:** React 18, Vite 4, TypeScript, MUI 5, styled-components, `fabric@7.4.0`, `vitest@0.34.6` (last line compatible with Vite 4).

**Spec:** `docs/superpowers/specs/2026-11-28-paint-fabric-design.md`

## Global Constraints

- `fabric` pinned to `7.4.0`; `react-painter` removed from `package.json`.
- Fabric must NOT be in the initial bundle: only `PaintCanvas.tsx` (and modules under `paint/` that import `fabric`) may import it; `PaintCanvas` is loaded via `React.lazy`.
- UI copy in Portuguese; every toolbar button has a `Tooltip` and an `aria-label`.
- Keep the 16 `swatchColors` already in `PaintApp.tsx` plus the free color input; color applies to brush, text, shapes.
- Brush width slider 1–40 px (default 6), shared by brush and eraser.
- Undo history limit: 30 snapshots.
- Image inserted scaled to fit within 60% of the page.
- Page sizes (exact): `fit` "Ajustar à janela"; `square` 1080×1080 "Quadrado"; `landscape` 1920×1080 "Paisagem 16:9"; `portrait` 1080×1920 "Retrato 9:16"; `a4-portrait` 1240×1754 "A4 retrato"; `a4-landscape` 1754×1240 "A4 paisagem".
- Page background `#ffffff`; area around a fixed page `#9e9e9e`.
- Saved file name `desenho.png`, at the page's real size.
- Node in this shell: run tools as `/Users/eureka-dev/.nvm/versions/node/v23.9.0/bin/node node_modules/<pkg>/bin/<bin>` (`npx`/`node` are broken by an nvm shell function). Below, `$N` = that node path.

## Review Focus

1. **Huge photo upload** (e.g. 6000×4000 from a phone) → scaled down to ≤60% of page, no freeze. Test: `fitImageScale` in Task 1.
2. **Non-image file picked** (accept filter bypassed, e.g. `.pdf`) → silently ignored, no crash. Test: `isImageFile` in Task 1.
3. **Delete/Backspace or Ctrl/Cmd+Z while typing in a text box** → edits the text, does not delete the object or undo the canvas. Test: `shortcutAction` in Task 1.
4. **Fit computed while window is hidden** (container 0×0) → scale stays a positive finite number, no NaN canvas. Test: `fitScale` in Task 1.
5. **More than 30 edits, then undo/redo after a new edit** → oldest dropped, redo stack cleared. Test: `createHistory` in Task 1.

---

### Task 1: Test runner + pure paint logic

**Files:**
- Modify: `package.json` (add devDependency `vitest@0.34.6`, script `"test": "vitest run"`)
- Create: `src/components/PaintApp/paint/history.ts`, `pageSizes.ts`, `imageFit.ts`, `shortcuts.ts`
- Test: `src/components/PaintApp/paint/paint.test.ts`

**Interfaces:**
- Produces:
  - `createHistory(limit = 30): { push(s: string): void; undo(): string | null; redo(): string | null; canUndo(): boolean; canRedo(): boolean; reset(s: string): void }` — holds the current snapshot; `undo` returns the previous snapshot (or null at start), `redo` the next.
  - `type PageSizeId = 'fit' | 'square' | 'landscape' | 'portrait' | 'a4-portrait' | 'a4-landscape'`; `PAGE_SIZES: { id: PageSizeId; label: string; width?: number; height?: number }[]` (no width/height for `fit`); `fitScale(page: {width:number;height:number}, container: {width:number;height:number}, padding = 16): number` — largest scale ≤ 1 so page fits container minus padding; returns `1` if container is non-positive.
  - `fitImageScale(img:{width:number;height:number}, page:{width:number;height:number}, ratio = 0.6): number` — ≤ 1, never upscales.
  - `isImageFile(file: { type: string }): boolean` — `type.startsWith('image/')`.
  - `shortcutAction(e: { key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }, ctx: { isEditingText: boolean; targetIsInput: boolean }): 'delete' | 'undo' | 'redo' | null`.

- [ ] **Step 1: Install vitest** — the repo uses `yarn.lock`, so use yarn: `ls ~/.nvm/versions/node/v23.9.0/bin/yarn` and run it via `$N` (`$N ~/.nvm/versions/node/v23.9.0/bin/yarn add -D vitest@0.34.6`); if yarn is missing, use `corepack` from the same node bin. Add `"test": "vitest run"`.

- [ ] **Step 2: Write the failing tests** in `paint.test.ts`:

```ts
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
    expect(fitScale({ width: 1920, height: 1080 }, { width: 976, height: 1000 }, 16)).toBeCloseTo(0.5)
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
```

- [ ] **Step 3: Run to verify failure** — `$N node_modules/vitest/vitest.mjs run` → FAIL (modules not found).
- [ ] **Step 4: Implement the four modules** with the signatures above. `fitScale`: `Math.min(1, (cw - 2p)/pw, (ch - 2p)/ph)`, return 1 if that is not finite or ≤ 0. `fitImageScale`: `Math.min(1, ratio*pw/iw, ratio*ph/ih)`.
- [ ] **Step 5: Run tests** — same command → all PASS. Also `$N node_modules/typescript/bin/tsc --noEmit` → no errors.
- [ ] **Step 6: Commit** — `git add package.json yarn.lock src/components/PaintApp/paint && git commit -m "feat(paint): add pure paint helpers and vitest"`

---

### Task 2: Fabric canvas with drawing basics, lazy loaded

**Files:**
- Modify: `package.json` (add `fabric@7.4.0`, remove `react-painter`)
- Create: `src/components/PaintApp/paint/useFabricCanvas.ts`, `src/components/PaintApp/PaintCanvas.tsx`, `src/components/PaintApp/PaintToolbar.tsx`
- Modify: `src/components/PaintApp/PaintApp.tsx`, `src/components/PaintApp/PaintApp.styles.ts` (drop `Painter*`/`ColorInput` styles that become unused; add toolbar/stage styles)

**Interfaces:**
- Consumes: `createHistory`, `shortcutAction` (Task 1).
- Produces:
  - `type Tool = 'select' | 'brush' | 'eraser'`
  - `useFabricCanvas(stageRef: RefObject<HTMLDivElement>, canvasElRef: RefObject<HTMLCanvasElement>): PaintApi` where
    `PaintApi = { tool: Tool; setTool(t: Tool): void; color: string; setColor(c: string): void; brushWidth: number; setBrushWidth(w: number): void; canUndo: boolean; canRedo: boolean; undo(): void; redo(): void; clear(): void; save(): void; getCanvas(): Canvas | null; commit(): void }`
    (`commit()` pushes a snapshot; Tasks 3–4 call it after programmatic changes.)
  - `PaintToolbar` props: `{ api: PaintApi; swatchColors: string[]; extra?: ReactNode }` (`extra` = slot for Task 3–5 buttons).
  - `PaintCanvas` default export, props `{}`.

- [ ] **Step 1: Swap deps** — add `fabric@7.4.0`, remove `react-painter`.
- [ ] **Step 2: Implement `useFabricCanvas`** — create `new Canvas(el, { backgroundColor: '#ffffff', isDrawingMode: true })` once; `PencilBrush` with `color`/`width`; eraser = `PencilBrush` with color `#ffffff`; `select` = `isDrawingMode=false`. Snapshot with `JSON.stringify(canvas.toJSON())` on `path:created`, `object:modified`, and via `commit()`; `undo/redo` → `canvas.loadFromJSON(...).then(() => canvas.requestRenderAll())`, suspend history pushes while loading. `clear()` removes objects, keeps white background, commits. `save()` → `toDataURL({ format: 'png', multiplier: 1 })` downloaded as `desenho.png`. `ResizeObserver` on `stageRef` → `setDimensions` to the stage size (Task 4 extends this for fixed pages). Keyboard: `window` `keydown` → `shortcutAction(e, { isEditingText: !!(canvas.getActiveObject() as any)?.isEditing, targetIsInput: e.target is INPUT/TEXTAREA })`; act on `undo`/`redo` only (Task 3 handles `delete`); listen only while the Paint window is open (pass `active: boolean` as third hook param). Dispose canvas on unmount.
- [ ] **Step 3: Implement `PaintToolbar`** — vertical column (like today): buttons Selecionar / Pincel / Borracha (active one `color="secondary"`), color input + 16 swatches, MUI `Slider` 1–40, Desfazer / Refazer (disabled per `canUndo`/`canRedo`), Limpar, Salvar; `extra` rendered after the tool buttons.
- [ ] **Step 4: Wire `PaintCanvas` + lazy load** — `PaintCanvas` renders toolbar + stage div with `<canvas>`. In `PaintApp`: `const PaintCanvas = lazy(() => import('./PaintCanvas'))`; render it inside `<Suspense fallback={<CircularProgress/>}>` only after the app has been opened once (`hasOpened` state), so it stays mounted afterwards. Pass `active={paintOpen}` down.
- [ ] **Step 5: Verify** — `tsc` clean; `$N node_modules/vitest/vitest.mjs run` PASS; `$N node_modules/vite/bin/vite.js build` → output lists a separate chunk containing fabric, and `grep -l "fabric" dist/assets/index-*.js` finds nothing for the main entry. In the browser (`preview_start` name `dev`): draw, change color/width, erase, undo/redo with buttons and Cmd+Z, clear, save downloads PNG, close and reopen keeps the drawing.
- [ ] **Step 6: Commit** — `git commit -am "feat(paint): replace react-painter with Fabric.js canvas"` (include new files).

---

### Task 3: Insert text, image, shapes, emoji; delete selected

**Files:**
- Create: `src/components/PaintApp/paint/insert.ts`, `src/components/PaintApp/InsertTools.tsx`
- Modify: `useFabricCanvas.ts` (handle `delete` shortcut), `PaintCanvas.tsx` (pass `<InsertTools/>` as `extra`)

**Interfaces:**
- Consumes: `PaintApi.getCanvas`, `PaintApi.commit`, `PaintApi.color`, `PaintApi.setTool`, `fitImageScale`, `isImageFile`.
- Produces (`insert.ts`, each adds at page center, sets it active, switches tool to `select` via caller, then caller commits):
  - `addText(canvas: Canvas, color: string): IText` — text `"Digite aqui"`, fontSize 48, enters editing (`enterEditing()` + `selectAll()`).
  - `addShape(canvas: Canvas, kind: 'rect' | 'circle' | 'line', color: string): FabricObject` — rect 200×140 filled, circle r=80 filled, line 240 wide stroke 6.
  - `addEmoji(canvas: Canvas, emoji: string): IText` — fontSize 96.
  - `addImageFromFile(canvas: Canvas, file: File): Promise<FabricImage | null>` — returns null if `!isImageFile(file)`; `FileReader.readAsDataURL` → `FabricImage.fromURL` → `scale(fitImageScale(...))`.
  - `deleteSelected(canvas: Canvas): boolean` — removes all active objects; false if none.
  - `EMOJIS = ['😀','😂','😍','😎','🥳','🤩','👍','❤️','⭐','🔥','🎉','🌈']`

- [ ] **Step 1: Implement `insert.ts`** per signatures.
- [ ] **Step 2: Implement `InsertTools`** — buttons Texto, Imagem (hidden `<input type="file" accept="image/*">`, reset `value` after use so same file can be re-picked), Formas (MUI `Menu`: Retângulo, Círculo, Linha), Adesivos (MUI `Menu` grid of `EMOJIS`), Apagar seleção. After each insert: `api.setTool('select')`, `api.commit()`.
- [ ] **Step 3: Delete shortcut** — in the hook keydown, `delete` → `deleteSelected` + `commit()` when it returns true.
- [ ] **Step 4: Verify** — `tsc` clean, tests PASS. Browser: add text and type in it (Backspace while typing edits text, does not remove the box); add each shape, emoji, an image from disk (use any jpg in `src/assets`, e.g. `bg3.jpg`) — each can be moved/resized/rotated; Delete removes selection; undo restores it; save PNG includes everything.
- [ ] **Step 5: Commit** — `git commit -m "feat(paint): insert text, images, shapes and emoji"` (add new files).

---

### Task 4: Page size selector

**Files:**
- Modify: `useFabricCanvas.ts`, `PaintToolbar.tsx` (or a small `PageSizeMenu.tsx` passed via `extra`), `PaintApp.styles.ts` (stage background `#9e9e9e`, page centered)

**Interfaces:**
- Consumes: `PAGE_SIZES`, `PageSizeId`, `fitScale` (Task 1).
- Produces: `PaintApi` gains `pageSize: PageSizeId; setPageSize(id: PageSizeId): void`.

- [ ] **Step 1: Extend the hook** — `fit`: internal dims = stage size, CSS = same (current behavior). Fixed size: `canvas.setDimensions({ width, height })` (backstore) then `setDimensions({ width: width*s + 'px', height: height*s + 'px' }, { cssOnly: true })` with `s = fitScale(page, stageSize)`; recompute `s` in the existing `ResizeObserver`. Changing size keeps objects in place and calls `commit()`. Store page size in the snapshot entry (e.g. history string = `JSON.stringify({ pageSize, canvas: canvas.toJSON() })`) so undo restores the previous size too.
- [ ] **Step 2: Toolbar menu** — "Tamanho da página" button opening an MUI `Menu` with the six `PAGE_SIZES` labels, current one checked.
- [ ] **Step 3: Verify** — tests PASS, `tsc` clean. Browser: pick Paisagem 16:9 → white 16:9 page centered on grey, drawing lands where the pointer is (pointer mapping correct at scale < 1); Save → PNG is exactly 1920×1080 (check with `sips -g pixelWidth -g pixelHeight ~/Downloads/desenho.png`); undo returns to previous size; switch back to Ajustar à janela.
- [ ] **Step 4: Commit** — `git commit -am "feat(paint): selectable page size"`

---

### Task 5: Fullscreen button

**Files:**
- Create: `src/components/PaintApp/paint/fullscreen.ts`
- Modify: `PaintApp.tsx`, `PaintApp.styles.ts` (when fullscreen, window fills screen: width/height `100%`, no offsets)

**Interfaces:**
- Produces: `isFullscreenSupported(doc: Document = document): boolean` (`!!doc.fullscreenEnabled`); `useFullscreen(ref: RefObject<HTMLElement>): { isFullscreen: boolean; toggle(): void; supported: boolean }` — listens to `fullscreenchange`; `toggle` → `ref.current.requestFullscreen()` / `document.exitFullscreen()`.

- [ ] **Step 1: Implement** `fullscreen.ts`; in `PaintApp` add a button next to close (`FullscreenIcon` / `FullscreenExitIcon`, tooltip "Tela cheia" / "Sair da tela cheia"), hidden when `!supported`. Closing the app while fullscreen also exits fullscreen. MUI menus/tooltips must still show in fullscreen: give the Menus `container={windowRef.current}` (or `disablePortal`).
- [ ] **Step 2: Verify** — `tsc` clean, tests PASS. Browser: enter fullscreen, canvas resizes (fit mode fills, fixed page re-fits), Formas/Adesivos/Tamanho menus visible, Esc exits and icon flips back.
- [ ] **Step 3: Commit** — `git commit -am "feat(paint): fullscreen toggle"` (add new file).

---

### Task 6: Final check

- [ ] **Step 1:** `$N node_modules/vitest/vitest.mjs run`, `tsc --noEmit`, `vite build`, eslint (`$N node_modules/eslint/bin/eslint.js src --ext ts,tsx`) → tests pass, no TS/lint errors (warnings may remain from untouched files), fabric only in the lazy chunk.
- [ ] **Step 2:** Browser walkthrough of every spec goal in one pass; open other apps to confirm Paint closes and reopens with drawing intact and nothing else regressed.
