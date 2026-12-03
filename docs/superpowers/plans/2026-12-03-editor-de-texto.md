# Editor de texto — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add a "Texto" app: a Tiptap rich-text editor, lazy-loaded, with autosave and download.
**Architecture:** Pure helpers in `src/components/TextoApp/texto.ts`. `TextoEditor.tsx` (Tiptap + toolbar) is lazy-loaded by `TextoApp.tsx` (AppWindow shell). The app is wired into `AppId`, the dock, the desk icons and the hamburger menu.
**Tech Stack:** @tiptap/react, @tiptap/starter-kit, @tiptap/extensions (Placeholder) 3.35.1; the rest as before.
**Spec:** `docs/superpowers/specs/2026-12-03-editor-de-texto-design.md`

## Global Constraints
- Same commands, branch, pt-BR copy and tokens as `2026-12-03-mesa-de-estudio.md`. New token `colors.sky = '#8ec5ff'`.
- Tiptap must not be in the initial `index-*.js` chunk.
- localStorage key `tk.texto`. Allowed link schemes: http, https, mailto.

## Review Focus
1. **localStorage unavailable** (private mode or quota) → the editor still works; saving silently no-ops. Test in Task 1.
2. **`javascript:` or garbage URL** → refused, and no link is created. Test in Task 1.
3. **Chunk load failure** → the window shows a retry message, not a blank desktop. Reuse `PaintLoadBoundary`, with its message generalized. Covered in Task 2.
4. **Closing and reopening** → the text is still there. Test in Task 2.
5. **Phone width** → the toolbar wraps and the page does not scroll sideways. Browser check in Task 3.

---

### Task 1: Helpers
**Files:** Create `src/components/TextoApp/texto.ts` and `texto.test.ts`.
**Produces:**
- `STORAGE_KEY = 'tk.texto'`
- `loadTexto(storage?: Pick<Storage,'getItem'> | null): string | null`
- `saveTexto(html: string, storage?: Pick<Storage,'setItem'> | null): void` (try/catch)
- `normalizeUrl(input: string): string | null` (trim; empty → null; no scheme → `https://`; scheme not in the allow-list → null)
- `buildHtmlDocument(bodyHtml: string, title: string): string` (`<!DOCTYPE html>`, `lang="pt-BR"`, charset, escaped `<title>`, minimal reading style)
- `WELCOME_HTML` (h1 "Bloco de notas" plus a short paragraph inviting the visitor to write and format)

- [ ] Tests:
  - `normalizeUrl('exemplo.com') === 'https://exemplo.com'`
  - `normalizeUrl('mailto:a@b.co')` is kept
  - `normalizeUrl('javascript:alert(1)') === null`
  - `normalizeUrl('  ') === null`
  - `loadTexto` with null storage → null
  - `saveTexto` with a throwing storage does not throw
  - `saveTexto` + `loadTexto` round-trip
  - `buildHtmlDocument` escapes the title and contains the body
- [ ] Run → FAIL. Implement. Run → PASS. Commit `feat(texto): utilitários do editor (link seguro, salvar, exportar)`.

### Task 2: Editor and app window
**Files:**
- Create `TextoEditor.tsx`, `TextoApp.tsx`, `TextoApp.styles.ts`, `TextoApp.test.tsx`.
- Modify `PaintLoadBoundary.tsx`: optional `appName` prop, default "Pintura", so the message reads "Não foi possível carregar o editor de texto" for Texto; the existing test keeps passing.

**Produces:**
- `<TextoEditor />` (default export, lazy target): `useEditor` with StarterKit and Placeholder ("Escreva algo…"); content = `loadTexto() ?? WELCOME_HTML`; `onUpdate` saves the HTML.
- Toolbar: a `role="toolbar"` with labeled IconButtons, `aria-pressed` from `editor.isActive`; Link uses `window.prompt` + `normalizeUrl`; Baixar opens an MUI Menu with ".html" / ".txt", downloading through a Blob URL with names `texto.html` / `texto.txt`.
- `<TextoApp isOpen onClose />`: AppWindow id `texto`, title "Texto", filename `sem-titulo.rtf`, width 860, `fill`; Suspense + load boundary around the lazy editor.

- [ ] Tests (jsdom, import `TextoEditor` directly, plus `TextoApp` with `await act` for lazy):
  - `mostra a barra com Negrito, Itálico e Baixar`
  - `abre com o texto de boas-vindas quando não há nada salvo`
  - `abre com o texto salvo` (localStorage preset)
  - `Limpar esvazia e salva`
  - `TextoApp aberto carrega o editor` (await until a contenteditable exists)

  If ProseMirror needs DOM APIs that jsdom lacks (e.g. `elementFromPoint`, `getClientRects`), stub them in the test file.
- [ ] Run → FAIL. Implement. Run → PASS; tsc. Commit `feat(texto): editor de texto formatado com Tiptap`.

### Task 3: Wiring and verification
**Files:**
- Modify `apps.ts` (+ `'texto'`), `Home.tsx`, `AppMenu.tsx` (Texto between Pintura and Relógio, icon `TextFieldsOutlined`, color sky), `DesktopIcons.tsx` (sheet "Aa", label "Texto", after Pintura), `MenuBar.tsx` (hamburger item "Texto"), `theme.ts` (sky), `Home.test.tsx`.

- [ ] Test: `dock Texto abre a janela Texto`. Run → FAIL. Implement. Run → PASS.
- [ ] Browser checks:
  - 1366×768: open Texto, type, bold, a link, close/reopen keeps the text, download .html works;
  - 375×812: toolbar wraps and `scrollWidth <= innerWidth`;
  - no console errors.
- [ ] Build: there is a separate TextoEditor chunk, and `index-*.js` has no "prosemirror". Commit `feat(texto): app Texto no dock, na mesa e no menu`.
