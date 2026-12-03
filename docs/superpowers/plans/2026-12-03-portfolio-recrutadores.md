# TK Desktop para recrutadores — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn TK Desktop into a recruiter-facing portfolio: an auto-opening "Sobre mim" window, a Projetos app, direct contact buttons everywhere, mobile layout, and real meta tags — all driven by one typed data file.

**Architecture:** All content lives in `src/data/perfil.ts` (pure data, no DOM imports, so `vite.config.ts` can import it). Pure helpers (`exemplo.ts`, `meta.ts`, `contact.ts`) are unit-tested; React pieces (`AppWindow`, `ContactMenu`, `SobreApp`, `ProjetosApp`) are tested in jsdom. `Home.tsx` keeps the "one app open at a time" state and starts with `'sobre'`.

**Tech Stack:** React 18, TypeScript, Vite 4, MUI 5 + styled-components (transient `$props`), react-rnd, vitest 0.34 (jsdom via `// @vitest-environment jsdom`, `createRoot` + `act`, no testing-library).

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-recrutadores-design.md`

## Global Constraints

- Node is run by absolute path (nvm shell function breaks `npx`): `N=/Users/eureka-dev/.nvm/versions/node/v23.9.0/bin/node`.
  - tests `$N node_modules/vitest/vitest.mjs run`
  - types `$N node_modules/typescript/bin/tsc --noEmit`
  - build `$N node_modules/vite/bin/vite.js build`
  - lint `$N node_modules/eslint/bin/eslint.js src --ext ts,tsx` (12 pre-existing warnings; add no new errors).
- Work on branch `feat/portfolio-recrutadores`; never commit to `main`.
- All UI copy in pt-BR. `<html lang="pt-BR">`.
- Mobile breakpoint: `@media (max-width: 767px)`. Top bar height 48px; dock height 92px.
- Contact is links only: `mailto:`, `https://www.linkedin.com/in/...`, `https://github.com/...`, `https://wa.me/<digits>`. No form, no backend, no external service.
- WhatsApp is optional; when `contatos.whatsapp` is absent the button does not render anywhere.
- Every content item carries `exemplo: boolean`. Nothing ever fails the build or tests because of `exemplo: true`.
- Real data (do not mark as exemplo): LinkedIn `https://www.linkedin.com/in/tiago-k-883271147/`, GitHub `https://github.com/tiagokise`, site URL `https://deskvite-gold.vercel.app`.
- Do not put the user's work e-mail anywhere; e-mail stays the placeholder `seu-email@exemplo.com` (perfil `exemplo: true`) until the user supplies one.
- Fabric must stay out of the initial bundle (Paint stays lazy).
- "Sobre mim" main content fits 1366×768 without scrolling.

## Review Focus

1. **Clipboard unavailable or denied** (HTTP preview, permissions) → "copiar e-mail" falls back to opening `mailto:`, never throws or silently does nothing. Test in Task 3.
2. **Project with no `online` and/or no `codigo` link** → those buttons are absent (no `href="undefined"`, no empty button). Test in Task 5.
3. **Leaving a project detail by opening another app, then reopening Projetos** → the grid shows, not the old detail. Test in Task 5.
4. **Long résumé / many technologies on a 375px screen** → content scrolls inside the window; the page itself does not scroll sideways. Checked in Task 7 browser verification (`document.documentElement.scrollWidth <= innerWidth`).
5. **Build with no site URL and no `VERCEL_PROJECT_PRODUCTION_URL`** → meta tags still emitted with relative `og:image` plus a warning, build succeeds. Test in Task 2.

---

### Task 1: Data file, exemplo listing, placeholder assets

**Files:**
- Create: `src/data/perfil.ts`, `src/data/exemplo.ts`, `src/data/perfil.test.ts`
- Create: `public/foto.jpg`, `public/og.png`, `public/curriculo.pdf`, `public/projetos/pixday.jpg`, `public/projetos/eureka.jpg`, `public/projetos/tkdesktop.jpg`
- Commit also: `docs/superpowers/specs/2026-12-03-portfolio-recrutadores-design.md`, this plan

**Interfaces:**
- Produces (`src/data/perfil.ts`):
  ```ts
  export type Contatos = { email: string; linkedin: string; github: string; whatsapp?: string }
  export type Perfil = { nome: string; cargo: string; resumo: string; disponibilidade?: string; foto: string; tecnologias: string[]; localizacao?: string; curriculo: string; contatos: Contatos; exemplo: boolean }
  export type Projeto = { id: string; titulo: string; resumo: string; problema: string; destaques: string[]; tecnologias: string[]; imagem: string; links: { online?: string; codigo?: string }; exemplo: boolean }
  export type Site = { url: string; titulo: string; descricao: string; exemplo: boolean }
  export const perfil: Perfil
  export const projetos: Projeto[]
  export const site: Site
  ```
  Paths (`foto`, `curriculo`, `imagem`) are public URLs starting with `/` (e.g. `/foto.jpg`).
- Produces (`src/data/exemplo.ts`): `listExemplos(p: Perfil, ps: Projeto[], s: Site): string[]` — human labels, e.g. `["perfil", "projeto pixday", "site"]`.

- [ ] **Step 1: Create branch** — `git checkout -b feat/portfolio-recrutadores`

- [ ] **Step 2: Write failing tests** in `src/data/perfil.test.ts` (node env):
  - `ids de projeto são únicos`
  - `e-mail tem formato válido` — `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
  - `links são https` — linkedin, github, every `links.online`/`links.codigo`, `site.url` start with `https://`
  - `whatsapp, se presente, só tem dígitos` — `/^\d{12,13}$/`
  - `arquivos existem em public/` — for `perfil.foto`, `perfil.curriculo`, each `imagem`: `fs.existsSync(path.join('public', p))`
  - `ao menos 1 projeto`
  - `listExemplos lista o que é exemplo` — with fixtures: perfil exemplo + one project exemplo → `['perfil', 'projeto x']`; all false → `[]`

- [ ] **Step 3: Run** `$N node_modules/vitest/vitest.mjs run src/data` → FAIL (module not found)

- [ ] **Step 4: Write `perfil.ts`** with this content (copy fixed by the spec):
  - `perfil`: nome `"Tiago Kiseliauskas"`; cargo `"Tech Lead · Desenvolvedor Full Stack"`; resumo `"Uno duas carreiras: 15 anos como designer gráfico e, desde 2020, desenvolvimento full stack na Eureka Digital, hoje como Tech Lead. Transformo layouts em produtos que funcionam de verdade, com interfaces cuidadas no front e APIs sólidas no back. Também trabalho com experiências em realidade virtual e aumentada (A-Frame)."`; disponibilidade `"Aberto a presencial, híbrido ou remoto"`; localizacao `"São Paulo"`; tecnologias `['React', 'Next.js', 'Node.js', 'TypeScript', 'A-Frame', 'VR/AR']`; foto `/foto.jpg`; curriculo `/curriculo.pdf`; contatos `{ email: 'seu-email@exemplo.com', linkedin: 'https://www.linkedin.com/in/tiago-k-883271147/', github: 'https://github.com/tiagokise' }` (no whatsapp); `exemplo: true`.
  - `projetos` (all `exemplo: true`, short placeholder texts in pt-BR the user will rewrite): `pixday` "PixDay — Controle de Mesada" online `https://pixday.vercel.app`; `eureka` "Plataforma Eureka Digital" online `https://www.eurekadigital.app`; `tkdesktop` "TK Desktop" online `https://deskvite-gold.vercel.app`, codigo `https://github.com/tiagokise/deskvite`.
  - `site`: url `https://deskvite-gold.vercel.app`, titulo `"Tiago Kiseliauskas — Tech Lead · Full Stack"`, descricao = first sentence of resumo, `exemplo: true`.
  - A header comment documenting: how to edit, `exemplo: false` when real, images ≤ ~200 KB 1200×750 WebP/JPG in `public/projetos/`, WhatsApp as digits with country code.
  - No imports besides types; no DOM APIs.

- [ ] **Step 5: Write `exemplo.ts`** (`listExemplos`).

- [ ] **Step 6: Create placeholder assets** with macOS `sips` from `src/assets/bg2.jpg`:
  - `sips -c 600 600 src/assets/bg2.jpg --out public/foto.jpg`
  - `sips -s format png -z 630 1200 src/assets/bg2.jpg --out public/og.png`
  - `sips -z 750 1200 src/assets/bg3.jpg --out public/projetos/<id>.jpg` for each of the 3 projects
  - `printf 'Curriculo de exemplo\n' | cupsfilter -i text/plain - > public/curriculo.pdf` (any valid PDF starting with `%PDF` works)
  - Keep each image under 200 KB (`sips -s formatOptions 70` if needed).

- [ ] **Step 7: Run** tests → PASS; `tsc --noEmit` → no errors.

- [ ] **Step 8: Commit** spec, plan, `src/data/*`, `public/*` — `feat(data): perfil e projetos tipados com marcação de exemplo`

---

### Task 2: Meta tags, favicon, lang

**Files:**
- Create: `src/data/meta.ts`, `src/data/meta.test.ts`
- Modify: `vite.config.ts`, `index.html`
- Move: `src/assets/favicon.ico` → `public/favicon.ico`; delete `public/vite.svg`

**Interfaces:**
- Consumes: `perfil`, `site`, `projetos`, `listExemplos` (Task 1).
- Produces (`src/data/meta.ts`):
  - `resolveBaseUrl(siteUrl: string, vercelHost: string | undefined): string | null` — `siteUrl` without trailing slash if non-empty; else `https://${vercelHost}` if set; else `null`.
  - `buildHeadTags(s: Site, base: string | null): string` — HTML string with `<title>`, `meta description`, `og:type=website`, `og:title`, `og:description`, `og:url` (only when base), `og:image` (`${base}/og.png` or `/og.png`), `og:locale=pt_BR`, `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`. Values HTML-escaped (`&`, `<`, `>`, `"`).

- [ ] **Step 1: Write failing tests** in `meta.test.ts`:
  - `resolveBaseUrl('https://a.app/', undefined) === 'https://a.app'`
  - `resolveBaseUrl('', 'x.vercel.app') === 'https://x.vercel.app'`
  - `resolveBaseUrl('', undefined) === null`
  - `buildHeadTags` with base → contains `property="og:image" content="https://a.app/og.png"` and `og:url`
  - with `null` base → contains `content="/og.png"` and no `og:url`
  - title `A & "B"` is escaped to `A &amp; &quot;B&quot;`

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement `meta.ts`.**
- [ ] **Step 4: Wire the plugin** in `vite.config.ts`: a `{ name: 'perfil-meta', transformIndexHtml }` plugin that injects `buildHeadTags(site, resolveBaseUrl(site.url, process.env.VERCEL_PROJECT_PRODUCTION_URL))` before `</head>`; in `configResolved`/`buildStart` with `command === 'build'`, `console.warn` when base is `null` and when `listExemplos(...)` is non-empty (list the items, point to `src/data/perfil.ts`). Import from `./src/data/perfil` and `./src/data/meta` (Vite bundles config imports).
- [ ] **Step 5: `index.html`**: `lang="pt-BR"`, remove the `<title>`, favicon `<link rel="icon" href="/favicon.ico" />`. Move the favicon; delete `public/vite.svg`; `grep -rn "vite.svg\|favicon.ico" src` must find nothing left pointing at the old paths.
- [ ] **Step 6: Run** tests → PASS; then build and check: `$N node_modules/vite/bin/vite.js build && grep -c 'og:image' dist/index.html` → `1`; build log shows the exemplo warning.
- [ ] **Step 7: Commit** — `feat(meta): meta tags geradas do perfil, favicon e lang pt-BR`

---

### Task 3: Contact menu

**Files:**
- Create: `src/components/Contact/contact.ts`, `src/components/Contact/ContactMenu.tsx`, `src/components/Contact/ContactLinks.tsx`, `src/components/Contact/Contact.test.tsx`

**Interfaces:**
- Consumes: `Contatos` (Task 1).
- Produces:
  - `contactLinks(c: Contatos): { id: 'email' | 'linkedin' | 'github' | 'whatsapp'; label: string; href: string }[]` — order e-mail, LinkedIn, GitHub, WhatsApp; WhatsApp only if present (`https://wa.me/${digits}`); e-mail `mailto:${email}`.
  - `copyEmail(email: string, deps?: { clipboard?: Pick<Clipboard, 'writeText'>; openUrl?: (url: string) => void }): Promise<'copied' | 'opened-mailto'>` — defaults `navigator.clipboard` and `window.location.assign`; on missing clipboard or rejection → `openUrl('mailto:...')`, returns `'opened-mailto'`.
  - `<ContactMenu contatos anchorEl onClose />` — MUI `Menu`; items: "Copiar e-mail" (calls `copyEmail`, shows MUI `Snackbar` "E-mail copiado!" on `'copied'`), "Enviar e-mail", "LinkedIn", "GitHub", "WhatsApp" (conditional). External links `target="_blank" rel="noopener noreferrer"`. Owns its Snackbar state so it stays mounted while closed.
  - `<ContactLinks contatos />` — the same links as a row of labelled MUI `Button`s (inline use at end of project detail), plus "Copiar e-mail".

- [ ] **Step 1: Write failing tests** (jsdom; MUI menus render in a portal — query `document.body`):
  - `contactLinks sem whatsapp não inclui whatsapp`; `com whatsapp '5511999999999' gera https://wa.me/5511999999999`
  - `copyEmail copia quando clipboard funciona` → fake `writeText` called with the e-mail, returns `'copied'`
  - `copyEmail cai para mailto quando clipboard rejeita` → `openUrl` called with `mailto:a@b.co`, returns `'opened-mailto'`
  - `copyEmail cai para mailto sem clipboard` (deps `{ clipboard: undefined, openUrl }`)
  - `ContactMenu aberto mostra LinkedIn e GitHub com href corretos e sem WhatsApp`
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS; `tsc --noEmit` clean.
- [ ] **Step 5: Commit** — `feat(contato): menu e botões de contato diretos`

---

### Task 4: Window shell + "Sobre mim"

**Files:**
- Create: `src/components/AppWindow/AppWindow.tsx`, `src/components/AppWindow/AppWindow.styles.ts`, `src/components/SobreApp/SobreApp.tsx`, `src/components/SobreApp/SobreApp.styles.ts`, `src/components/SobreApp/SobreApp.test.tsx`
- Create: `src/components/ExemploBadge/ExemploBadge.tsx` (small "exemplo" chip, renders nothing when `exemplo` is false)

**Interfaces:**
- Consumes: `perfil` (Task 1), `ContactMenu` (Task 3).
- Produces:
  - `<AppWindow id: string, title: string, isOpen: boolean, onClose: () => void, width?: number, children />` — renders nothing when closed; `role="dialog"`, `aria-labelledby={`${id}-title`}`; `<h2 id=...>` title bar with close button `aria-label="Fechar"`; focuses the dialog element (`tabIndex={-1}`) when it opens. Desktop: `position: absolute`, centered horizontally, `top: 16px`, `max-height: calc(100% - 32px)`, inner content `overflow: auto`, `width: min(${width}px, calc(100vw - 32px))`, same look as `Window` (#ccc, 12px radius, 3px `#00000020` border). Mobile (`max-width: 767px`): `position: fixed; inset: 48px 0 92px 0; border-radius: 0; width: auto`.
  - `<SobreApp isOpen onClose onVerProjetos: () => void />` — inside `AppWindow` (id `sobre`, title "Sobre mim", width 720): photo (`alt` = nome), nome, cargo, localizacao · disponibilidade, resumo, technology chips, `ExemploBadge`, buttons **Ver projetos** (`onVerProjetos`), **Baixar currículo** (`<a href={perfil.curriculo} download>`), **Entrar em contato** (opens `ContactMenu` anchored to that button).

- [ ] **Step 1: Write failing tests** (jsdom):
  - `AppWindow fechado não renderiza nada`
  - `AppWindow aberto tem role dialog rotulado pelo título e recebe foco` — `document.activeElement` is the dialog
  - `SobreApp mostra nome, cargo e os três botões`; `Baixar currículo` has `href="/curriculo.pdf"` and `download`
  - `Ver projetos chama onVerProjetos`; `Fechar chama onClose`
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** — `feat(sobre): janela Sobre mim e moldura de janela acessível`

---

### Task 5: Projetos app

**Files:**
- Create: `src/components/ProjetosApp/ProjetosApp.tsx`, `src/components/ProjetosApp/ProjetosApp.styles.ts`, `src/components/ProjetosApp/ProjetosApp.test.tsx`

**Interfaces:**
- Consumes: `Projeto`, `projetos`, `perfil` (Task 1), `AppWindow`, `ExemploBadge` (Task 4), `ContactLinks` (Task 3).
- Produces: `<ProjetosApp isOpen onClose projetos?: Projeto[] />` (`projetos` defaults to the data file; the prop exists for tests). Local state `projetoAberto: string | null`, reset to `null` whenever `isOpen` becomes false. Grid: cards (button, image `loading="lazy"` with `alt` = título, título, resumo, `ExemploBadge`). Detail: "Voltar" button, image, título, problema, destaques list, tecnologias, **Ver online** / **Código** links only when present (`target="_blank" rel="noopener noreferrer"`), then `ContactLinks`. Images keep 16:10 (`aspect-ratio: 16 / 10; object-fit: cover`) so a failed load doesn't collapse the card. Window width 960.

- [ ] **Step 1: Write failing tests** (jsdom, fixture of 2 projects, one with no links):
  - `grade mostra um card por projeto`
  - `clicar no card abre o detalhe e Voltar retorna à grade`
  - `detalhe mostra Ver online e Código com href do projeto`
  - `projeto sem links não mostra Ver online nem Código` (and no element with `href="undefined"`)
  - `fechar e reabrir volta para a grade` — render open → open detail → rerender `isOpen={false}` → rerender `isOpen` → grid visible
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** — `feat(projetos): app Projetos com grade e detalhe`

---

### Task 6: Wire into the desktop

**Files:**
- Modify: `src/containers/Home/Home.tsx`, `src/components/AppMenu/AppMenu.tsx`, `src/components/MenuBar/MenuBar.tsx`, `src/components/MenuBar/MenuBar.styles.ts`
- Create: `src/components/ExemploBanner/ExemploBanner.tsx`, `src/containers/Home/Home.test.tsx`
- Delete: `src/components/SiteTk/`, `src/components/BackgroundPreferences/`

**Interfaces:**
- Consumes: `SobreApp`, `ProjetosApp`, `ContactMenu`, `listExemplos`, data.
- Produces:
  - `Home`: `type AppId = 'clock' | 'paint' | 'gallery' | 'sobre' | 'projetos'`; `useState<AppId | null>('sobre')`; keeps `setterFor`. Renders `ExemploBanner` above `MenuBar`.
  - `AppMenu` props become `{ openApp: AppId | null; toggle: (id: AppId) => void }` (export `AppId` from `Home.tsx` or a small `src/containers/Home/apps.ts`). Dock order: Sobre mim (Info icon, tooltip "Sobre mim"), Projetos (BusinessCenterTwoTone, enabled, tooltip "Projetos"), Relógio, Pintura, Galeria.
  - `MenuBar` props `{ openApp: (id: AppId) => void; clockOpen: boolean; setClockOpen }`. Hamburger items: Sobre mim, Projetos, Baixar currículo (`component="a" href={perfil.curriculo} download`), Fale comigo (opens the contact menu anchored on the "Fale comigo" button). Fix the current bug of `<Menu>` nested inside the `IconButton` (move it out). Add a visible **Fale comigo** button on the right of the top bar opening `ContactMenu`. Title "TK System" may stay.
  - `ExemploBanner({ show }: { show: boolean })` + in Home `show = import.meta.env.PROD && listExemplos(perfil, projetos, site).length > 0`. Text: "Conteúdo de exemplo — edite src/data/perfil.ts". Thin, fixed height, does not cover the top bar (in normal flow above it).

- [ ] **Step 1: Write failing test** `Home.test.tsx` (jsdom, wrap in `MemoryRouter` if anything needs router; stub `window.matchMedia` if MUI asks):
  - `ao carregar, a janela Sobre mim está aberta` — a `[role="dialog"]` labelled "Sobre mim"
  - `botão Projetos do dock abre Projetos e fecha Sobre mim`
  - `Ver projetos dentro de Sobre mim troca para Projetos`
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the changes above; delete `SiteTk` and `BackgroundPreferences`; `grep -rn "SiteTk\|components/BackgroundPreferences" src` → nothing.
- [ ] **Step 4: Run** full suite → PASS; `tsc --noEmit` clean; lint has no new errors.
- [ ] **Step 5: Commit** — `feat(desktop): Sobre mim ao abrir, Projetos no dock, Fale comigo no topo`

---

### Task 7: Mobile layout + browser verification

**Files:**
- Modify: `src/components/AppMenu/AppMenu.styles.ts`, `src/components/ClockApp/ClockApp.tsx`, `src/components/PaintApp/PaintApp.styles.ts`, `src/components/GalleryApp/GalleryApp.styles.ts`, `src/components/MenuBar/MenuBar.styles.ts`, `src/styles/Home.styles.tsx` as needed

**Interfaces:**
- Consumes: breakpoint and heights from Global Constraints.

- [ ] **Step 1: Dock** — at ≤767px: `left: 0; right: 0; transform: none; max-width: 100vw; overflow-x: auto; justify-content: flex-start` (centered when it fits is fine); smaller gap.
- [ ] **Step 2: Windows** — at ≤767px Paint (non-maximized) and Gallery use `position: fixed; inset: 48px 0 92px 0; width: auto; height: auto; border-radius: 0`. Clock: `disableDragging` when `useMediaQuery('(max-width:767px)')` (MUI) and keep it centered.
- [ ] **Step 3: Top bar** — at ≤767px the "Fale comigo" button stays visible (icon-only with `aria-label="Fale comigo"` if needed); the centered clock can hide.
- [ ] **Step 4: Verify in the browser** (`preview_start` name "dev"):
  - Desktop 1366×768: Sobre mim opens on load; its buttons visible without scrolling; Projetos grid → detail → voltar; Fale comigo menu; copiar e-mail shows "E-mail copiado!" (or opens mailto on HTTP); no console errors.
  - Mobile 375×812: each app opens fullscreen between bar and dock; `document.documentElement.scrollWidth <= window.innerWidth`; dock scrolls horizontally.
  - Network: Fabric chunk not requested until Pintura opens.
  - Screenshot both sizes.
- [ ] **Step 5: Full checks** — tests, `tsc --noEmit`, lint (no new errors), build (warning lists exemplo items).
- [ ] **Step 6: Commit** — `feat(mobile): janelas em tela cheia e dock rolável no celular`
