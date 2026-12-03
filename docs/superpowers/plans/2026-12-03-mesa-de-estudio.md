# Mesa de estúdio + Jogos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Restyle TK System to the approved "mesa de estúdio" direction and add a Jogos app embedding ArcadeMania.

**Architecture:** One token module (`src/styles/theme.ts`) feeds styled-components and an MUI `ThemeProvider`. Existing components are restyled; new pieces are `JogosApp`, `DesktopIcons`, `PostIt`. `AppId` gains `'jogos'`.

**Tech Stack:** React 18, TS, Vite 4, MUI 5 + styled-components, vitest jsdom.

**Spec:** `docs/superpowers/specs/2026-12-03-mesa-de-estudio-design.md` (colors, copy and layout fixed there).

## Global Constraints
- Same commands/node path, branch `feat/portfolio-recrutadores`, pt-BR copy, 767px breakpoint as the previous plan.
- Colors: ink `#1a1a1a`, paper `#f4f0e8`, dot `#d6cfc2`, accent `#ff5b2e`, yellow `#ffd34d`, mint `#7fd1b9`, lilac `#b9a7f5`. Hard shadow `6px 6px 0 #1a1a1a` (dock/post-it `4px 4px 0`). No blur shadows on the new chrome.
- Every existing test keeps passing; no new lint errors.
- Fabric stays lazy; iframe mounts only while Jogos is open.

## Review Focus
1. **Jogos fullscreen exit when switching apps** → leaving Jogos (another app/close) exits page fullscreen, like Paint. Test in Task 2.
2. **Dock taller with labels** → no window/Paint/Gallery hides under the dock at 1366×768 or 375×812. Browser check in Task 4.
3. **Custom wallpaper from Fundos** → still overrides the paper background. Browser check in Task 4.
4. **Keyboard users** → desktop icons and dock items are real buttons/links with labels; focus ring visible on paper. Test in Task 3 (labels), check in Task 4 (ring).
5. **Reduced motion** → window animation disabled under `prefers-reduced-motion: reduce`. Code check in Task 1.

---

### Task 1: Tokens, fonts, MUI theme, window chrome, paper desktop
**Files:** Create `src/styles/theme.ts`; modify `src/main.tsx`, `package.json` (add `@fontsource/fraunces`, `@fontsource/ibm-plex-mono`), `src/components/AppWindow/AppWindow.{tsx,styles.ts}`, `src/components/Window/Window.styles.ts`, `src/styles/Home.styles.tsx`, `src/containers/Home/Home.tsx` (background default `null` = paper).
**Interfaces — Produces:** `colors`, `fonts { display, mono, body }`, `hardShadow(px)`, `DOCK_HEIGHT` (one number, desktop reserved space incl. margin), `TOPBAR_HEIGHT = 44`, `muiTheme` (primary = ink, secondary = accent, `shape.borderRadius 8`, Button `textTransform: none`, `borderRadius: 999`, `disableElevation`). `AppWindow` gains `filename?: string` (decorative, `aria-hidden`), `fill?: boolean` (content takes max height), `actions?: ReactNode` (extra title-bar buttons), `maximized?: boolean` (fixed inset 0, z-index 1200).
- [ ] Add a test to `SobreApp.test.tsx`: `AppWindow mostra o nome de arquivo decorativo` (span with `aria-hidden="true"` containing `sobre-mim.txt` when `filename` given; dialog label still the title). Run → FAIL.
- [ ] Install fonts with yarn (absolute path), implement tokens/theme/chrome; window enter animation 120ms inside `@media (prefers-reduced-motion: no-preference)`.
- [ ] Replace hardcoded `92px`/`calc(100vh - 170px)` in Paint/Gallery/AppMenu styles with `DOCK_HEIGHT`.
- [ ] Tests, tsc → PASS. Commit `feat(design): tokens da mesa de estúdio, tema MUI e nova moldura de janela`.

### Task 2: Jogos app
**Files:** Create `src/components/JogosApp/JogosApp.tsx`, `JogosApp.test.tsx`; modify `src/data/perfil.ts` (+ `export const jogos = { titulo: 'ArcadeMania', url: 'https://games-psi-fawn.vercel.app' }`), `src/data/perfil.test.ts` (url is https).
**Interfaces — Consumes:** `AppWindow` (Task 1), `useFullscreen` from `PaintApp/paint/fullscreen`. **Produces:** `<JogosApp isOpen onClose />` — AppWindow id `jogos`, title "Jogos", filename `arcademania.app`, `fill`, width 1100, `maximized = isOpen && fullscreen.isFullscreen`; actions: fullscreen toggle (aria-label "Tela cheia"/"Sair da tela cheia", only if supported) and link "Abrir em nova aba" (`target=_blank rel=noopener noreferrer`). Body: `<iframe title="ArcadeMania" src={jogos.url} allow="fullscreen; gamepad; autoplay" />` filling the content, no border. Effect: when `isOpen` becomes false → `fullscreen.exit()`.
- [ ] Tests: `fechado não renderiza iframe`; `aberto mostra iframe do ArcadeMania com título`; `link Abrir em nova aba aponta para o site`; `fechar sai da tela cheia` (mock `document.fullscreenElement` + `document.exitFullscreen` spy, rerender closed → called). Run → FAIL.
- [ ] Implement. Tests, tsc → PASS. Commit `feat(jogos): app Jogos com ArcadeMania em janela`.

### Task 3: Shell — top bar, dock, desktop icons, post-it, wiring
**Files:** Modify `MenuBar.{tsx,styles.ts}`, `AppMenu.{tsx,styles.ts}`, `Home.tsx`, `apps.ts` (+ `'jogos'`), `Home.test.tsx`; create `src/components/DesktopIcons/DesktopIcons.tsx`, `src/components/PostIt/PostIt.tsx`.
**Interfaces — Produces:**
- `MenuBar` shows "TK●system", text links (buttons) Sobre mim/Projetos/Jogos (hidden <768), mono date+time via `Intl` pt-BR (`qua 3 dez · 15:42`; click toggles clock), orange "Fale comigo" pill. The hamburger also lists Jogos.
- `AppMenu` dock items `{ id, label, color, icon }` in spec order with visible label text; Fundos = `gallery`; `aria-pressed` for the open app.
- `<DesktopIcons openApp={(id) => void} />`: buttons Projetos, Jogos, Pintura + `<a href={perfil.curriculo} download>` Currículo; hidden <768.
- `<PostIt texto={perfil.disponibilidade} />`: renders nothing without text; hidden <768.
- [ ] Tests in `Home.test.tsx`: `dock tem rótulo visível Jogos e abre a janela Jogos`; `ícone Projetos da mesa abre Projetos`; `post-it mostra a disponibilidade`; existing three still pass (dock "Projetos" aria-label unchanged). Run → FAIL.
- [ ] Implement. Tests, tsc, lint → PASS. Commit `feat(design): barra, dock com rótulos, ícones na mesa e post-it`.

### Task 4: Restyle content + legacy windows, browser verification
**Files:** `SobreApp.styles.ts` (Fraunces name, mono role line), `SobreApp.tsx` (filename `sobre-mim.txt`), `ProjetosApp.styles.ts` (cards white, ink border, hard shadow, hover lifts shadow), `ProjetosApp.tsx` (filename `projetos/`), `ExemploBadge`, `ClockApp`/`GalleryApp` styles as needed.
- [ ] Browser (preview "dev"): 1366×768 — Sobre mim on load, buttons visible without scroll; open each app (Projetos→detail, Jogos loads the iframe, Pintura, Relógio, Fundos); pick a wallpaper and confirm it replaces the paper; Tab through dock shows a focus ring; no console errors. 375×812 — windows fill between bar and dock, `scrollWidth <= innerWidth`, dock scrolls. Screenshots of both.
- [ ] Full checks (tests, tsc, lint, build; Fabric chunk not in index). Commit `feat(design): Sobre mim e Projetos no estilo mesa de estúdio`.
