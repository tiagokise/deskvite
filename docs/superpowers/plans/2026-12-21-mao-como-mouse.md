# Mão como mouse Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Navegar no TK Desktop com a mão pela webcam: mover, clicar, rolar e fechar a janela aberta.

**Architecture:** Um detector (único arquivo que conhece TensorFlow.js) devolve 21 pontos. Uma máquina de gestos pura transforma pontos em ações; um módulo de página executa as ações no DOM; um controlador cuida de câmera, carregamento e ciclo de vida. `HandControl` junta tudo e é montado em `Home`.

**Tech Stack:** React 18, Vite 4, TypeScript, MUI 5, styled-components 6, Vitest 0.34 + jsdom, TensorFlow.js 4.22.0, `@tensorflow-models/hand-pose-detection` 2.0.1.

**Spec:** `docs/superpowers/specs/2026-12-21-mao-como-mouse-design.md`

## Global Constraints

- Runtime `tfjs`, backend WebGL, modelo `lite`, uma mão. Só `detector.ts` importa TensorFlow.
- TensorFlow.js e modelo carregam por `import()` somente após **"Ligar câmera"**; não entram no pacote inicial.
- Modelo servido de `public/models/hand/`; nenhum acesso ao TF Hub em produção.
- A câmera só é pedida após ação do visitante e é liberada ao desligar, em qualquer falha e ao desmontar.
- Mouse e teclado continuam funcionando sempre.
- Botão escondido abaixo de 768 px (`MOBILE`) e quando não houver `navigator.mediaDevices?.getUserMedia`.
- Textos em português, exatamente como no spec. Testes sem Testing Library: seguir `createRoot` + `act` de `Home.test.tsx`.
- Não commitar `public/1784784560919.png`. Não fazer push: a `main` publica na Vercel.

**Ambiente:** antes de comandos Node neste shell:

```bash
unset -f node npm npx yarn nvm 2>/dev/null; export PATH="$HOME/.nvm/versions/node/v22.17.1/bin:$PATH"
```

Base verificada em 2026-12-21: 85 testes passando e `tsc --noEmit` limpo.

## Review Focus

1. Abrir a mão depois do punho passa por uma posição de pinça: não pode clicar (Task 2).
2. O modelo perde a mão por um ou dois quadros durante a pinça: o gesto deve continuar (Task 2).
3. "Desligar" enquanto a câmera ou o modelo ainda carrega: a câmera não pode acender ou continuar ligada depois (Task 4).
4. Voltar para uma aba que ficou oculta com o punho fechado: não pode fechar a janela de imediato (Task 4).
5. Câmera desconectada durante o uso: mostrar erro e "Tentar de novo", sem congelar o cursor (Task 4).

## Arquivos

| Arquivo em `src/components/HandControl/` | Responsabilidade |
|---|---|
| `types.ts` | Tipos compartilhados |
| `detector.ts` | TensorFlow.js: vídeo → pontos |
| `mediapipeHandsStub.ts` | Substitui a dependência não usada pelo runtime `tfjs` |
| `gestures.ts` | Pontos + tempo → cursor e ação (puro) |
| `pageActions.ts` | Clique, rolagem e aviso de "use o mouse" no DOM |
| `controller.ts` | Câmera, carregamento, laço e erros |
| `HandControl.tsx`, `HandControl.styles.ts` | Explicação, painel e cursor |

---

### Task 1: Detector e prova do build

**Files:**
- Create: `types.ts`, `detector.ts`, `mediapipeHandsStub.ts` em `src/components/HandControl/`
- Create: `public/models/hand/{detector,landmark}/{model.json,group1-shard1of1.bin}`
- Modify: `package.json`, `yarn.lock`, `vite.config.ts`

**Interfaces — Produces:**

```ts
// types.ts
export type Point = { x: number; y: number }
/** 21 pontos MediaPipe em pixels do vídeo, já espelhados. */
export type HandFrame = { points: Point[]; width: number; height: number }
export interface HandDetector {
  detect(video: HTMLVideoElement): Promise<HandFrame | null>
  dispose(): void
}
// detector.ts
export function createHandDetector(): Promise<HandDetector>
```

- [ ] **Step 1: Criar o branch e commitar spec e plano**

```bash
git switch -c feat/mao-como-mouse
git add docs/superpowers/specs/2026-12-21-mao-como-mouse-design.md docs/superpowers/plans/2026-12-21-mao-como-mouse.md
git commit -m "docs(mao): design e plano da mão como mouse"
```

- [ ] **Step 2: Instalar as dependências**

```bash
yarn add --exact @tensorflow-models/hand-pose-detection@2.0.1 @tensorflow/tfjs-core@4.22.0 @tensorflow/tfjs-converter@4.22.0 @tensorflow/tfjs-backend-webgl@4.22.0
```

O aviso de peer `@mediapipe/hands` é esperado; não instalar esse pacote (24 MB, não usado).

- [ ] **Step 3: Baixar o modelo lite (cerca de 4 MB)**

```bash
for m in detector landmark; do
  mkdir -p public/models/hand/$m
  for f in model.json group1-shard1of1.bin; do
    curl -fL "https://tfhub.dev/mediapipe/tfjs-model/handpose_3d/$m/lite/1/$f?tfjs-format=file" -o public/models/hand/$m/$f
  done
done
ls -l public/models/hand/*
```

Expected: `.bin` de cerca de 1,9 MB (detector) e 2,0 MB (landmark); os `model.json` são JSON válido.

- [ ] **Step 4: Implementar `createHandDetector`**

Registrar o backend WebGL, `await tf.setBackend('webgl')` (lançar erro se retornar `false`) e `await tf.ready()`. Criar `SupportedModels.MediaPipeHands` com `runtime: 'tfjs'`, `modelType: 'lite'`, `maxHands: 1`, `detectorModelUrl: '/models/hand/detector/model.json'` e `landmarkModelUrl: '/models/hand/landmark/model.json'`. `detect` usa `estimateHands(video, { flipHorizontal: true })` e devolve `null` sem mão.

- [ ] **Step 5: Adicionar o alias**

Em `vite.config.ts`, `resolve.alias` aponta `@mediapipe/hands` para o stub. O stub exporta `Hands`, o único nome que o pacote importa (verificado na 2.0.1): uma classe cujo construtor lança `Error('runtime mediapipe não suportado')`.

- [ ] **Step 6: Provar build e detecção**

Criar dois arquivos temporários na raiz: `hand-spike.html`, com um módulo que chama `createHandDetector()` e `detect` sobre a webcam e imprime o resultado; e `vite.spike.config.ts`, que estende `vite.config.ts` com `build.rollupOptions.input: 'hand-spike.html'` e `build.outDir: 'dist-ssr'` (já ignorado pelo git). O build normal ainda não importa o detector, por isso não serve de prova.

Run: `yarn vite build --config vite.spike.config.ts && yarn vite preview --config vite.spike.config.ts`

Expected: build sem erro de export. Em `http://localhost:4173/hand-spike.html`, uma mão produz 21 pontos, e a aba de rede não mostra `tfhub.dev`. A câmera precisa ser autorizada pelo Tiago. **Se o build ou a detecção não funcionar, parar e consultar o Tiago sobre `@mediapipe/tasks-vision`.** Ao final, apagar os dois arquivos e `dist-ssr`.

- [ ] **Step 7: Verificar e commitar**

Run: `yarn test && yarn tsc --noEmit && yarn build` — Expected: tudo passa.

```bash
git add package.json yarn.lock vite.config.ts public/models/hand src/components/HandControl
git commit -m "feat(mao): detector de mão com TensorFlow.js"
```

### Task 2: Máquina de gestos

**Files:** Create `src/components/HandControl/gestures.ts`; Test `gestures.test.ts`

**Interfaces — Consumes:** `HandFrame`, `Point`. **Produces:**

```ts
export type GestureAction =
  | { type: 'click' }
  | { type: 'scroll'; dy: number } // fração da altura da tela; positivo = descer o conteúdo
  | { type: 'close' }
export type GestureOutput = {
  cursor: Point | null // 0..1 da tela
  pinching: boolean
  fistProgress: number // 0..1
  action: GestureAction | null
}
export type GestureState // opaco para os consumidores
export function initialGestureState(): GestureState
export function stepGesture(state: GestureState, frame: HandFrame | null, now: number): { state: GestureState; output: GestureOutput }
```

**Regras e valores iniciais** (constantes no topo do arquivo):

- Cursor: articulação do indicador (ponto 5), que se move pouco na pinça. A faixa 0,2–0,8 do vídeo, em x e y, cobre a tela inteira, com limite em 0–1. Suavização exponencial de 0,35; o primeiro quadro não é suavizado.
- Pinça: distância(4, 8) ÷ distância(0, 9). Começa abaixo de 0,25 e termina acima de 0,40.
- Rolagem: começa quando a mão se move mais de 0,04 da altura do vídeo na vertical desde o início da pinça. A cada quadro, `dy` = subida da mão desde o quadro anterior ÷ altura do vídeo ÷ 0,6; mão para cima gera `dy` positivo. Depois disso, soltar não clica. O cursor fica parado durante toda a pinça.
- Punho: as pontas 8, 12, 16 e 20 estão mais perto do pulso (0) que as articulações 6, 10, 14 e 18. Mantido por 1000 ms, emite `close` uma vez até a mão abrir.
- Punho tem prioridade: cancela a pinça. Depois dele, uma nova pinça só vale após a razão passar de 0,40.
- Mão ausente: até 200 ms mantém estado e cursor, sem ação; depois disso, volta ao estado inicial com `cursor: null`.

- [ ] **Step 1: Escrever os testes que falham**

Criar `hand({ x, y, ratio, fist })`, que monta 21 pontos em um quadro de 640×480 com o ponto 5 em (x, y) normalizado, e `run(frames: [HandFrame | null, number][])`, que devolve as saídas.

```ts
const actions = (out: GestureOutput[]) => out.map((o) => o.action).filter(Boolean)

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
```

`open`, `pinch` e `fist` são atalhos de `hand` com razão 0,8, 0,1 e 0,1 (com dedos dobrados); posição padrão (0,5, 0,5). No teste da mão perdida, o tempo conta desde o último quadro com mão.

- [ ] **Step 2:** Run `yarn test gestures` — Expected: FAIL, `gestures` não encontrado.
- [ ] **Step 3:** Implementar `initialGestureState` e `stepGesture`, sem DOM nem relógio interno.
- [ ] **Step 4:** Run `yarn test gestures` — Expected: PASS.
- [ ] **Step 5:** `git add src/components/HandControl && git commit -m "feat(mao): reconhece pinça, rolagem e punho"`

### Task 3: Ações na página

**Files:**
- Create: `src/components/HandControl/pageActions.ts`; Test: `pageActions.test.ts`
- Modify: `PaintApp/PaintApp.tsx`, `JogosApp/JogosApp.tsx` (botão de tela cheia), `Contact/ContactLinks.tsx`, `Contact/ContactMenu.tsx` ("Copiar e-mail"), `PaintApp/InsertTools.tsx` ("Inserir imagem"), `ToolButton/ToolButton.tsx` (nova prop `needsMouse?: boolean`, que põe `data-needs-mouse` no botão)

**Interfaces — Produces:**

```ts
/** x e y em pixels da janela. */
export function needsMouse(target: Element | null): boolean
export function clickAt(x: number, y: number): 'clicked' | 'needs-mouse' | 'none'
export function scrollAt(x: number, y: number, dyPx: number): void
```

- `needsMouse`: `target.closest('[target="_blank"], [data-needs-mouse], iframe, input[type="file"]')`.
- `clickAt`: usa `document.elementFromPoint`. Despacha um `MouseEvent('click')` que borbulha, é cancelável e leva `clientX/clientY`, no `closest('button, a, input, [role="menuitem"], [role="button"]')` ou, sem ele, no próprio elemento (assim clicar fora fecha menus do MUI). Controle desabilitado devolve `'none'`.
- `scrollAt`: sobe do elemento até o primeiro ancestral com `overflow-y` `auto` ou `scroll` e `scrollHeight > clientHeight`; soma `dyPx` a `scrollTop`.

- [ ] **Step 1: Escrever os testes que falham** (jsdom; simular `document.elementFromPoint`)

Casos: `'clica no botão quando o alvo é o ícone SVG dentro dele'` (handler chamado 1 vez, retorno `'clicked'`); `'link em nova aba não é clicado'`, `'data-needs-mouse não é clicado'` e `'iframe não é clicado'` (handler 0 vezes, `'needs-mouse'`); `'botão desabilitado não é clicado'` (`'none'`); `'ponto vazio devolve none'`; `'rola o ancestral rolável mais próximo'` (`scrollTop` de 0 para 40; ancestral externo continua em 0); `'sem ancestral rolável não lança erro'`. Em `Contact.test.tsx`: o botão "Copiar e-mail" tem `data-needs-mouse`.

- [ ] **Step 2:** Run `yarn test pageActions Contact` — Expected: FAIL.
- [ ] **Step 3:** Implementar as três funções e adicionar `data-needs-mouse` aos controles listados.
- [ ] **Step 4:** Run `yarn test` — Expected: PASS em toda a suíte.
- [ ] **Step 5:** `git add src && git commit -m "feat(mao): clique e rolagem na página"`

### Task 4: Controlador de câmera

**Files:** Create `src/components/HandControl/controller.ts`; Test `controller.test.ts`

**Interfaces — Consumes:** `HandDetector`, `initialGestureState`, `stepGesture`, `GestureOutput`. **Produces:**

```ts
export type HandError = 'denied' | 'no-camera' | 'busy' | 'load-failed' | 'disconnected'
export type HandStatus =
  | { kind: 'off' } | { kind: 'loading' } | { kind: 'searching' } | { kind: 'tracking' }
  | { kind: 'error'; error: HandError }
export type ControllerDeps = {
  getStream: () => Promise<MediaStream>
  loadDetector: () => Promise<HandDetector>
  onStatus: (status: HandStatus) => void
  onFrame: (output: GestureOutput) => void
  requestFrame?: (cb: () => void) => number // padrão: requestAnimationFrame
  cancelFrame?: (id: number) => void
  now?: () => number // padrão: performance.now
}
export type HandController = { start(video: HTMLVideoElement): Promise<void>; stop(): void }
export function createHandController(deps: ControllerDeps): HandController
export const getCameraStream: () => Promise<MediaStream> // 640×480, facingMode 'user', sem áudio
```

- Cada `start` tem um número de sessão; após cada `await`, uma sessão antiga libera o que recebeu e sai em silêncio.
- Um quadro por vez: agendar o próximo só depois de `detect` terminar.
- `document.hidden`: não detectar; ao voltar, reiniciar o estado dos gestos.
- `NotAllowedError` → `denied`; `NotFoundError` → `no-camera`; `NotReadableError` → `busy`; outra falha de câmera → `no-camera`; falha em `loadDetector` ou `detect` → `load-failed`; evento `ended` da trilha → `disconnected`.
- `stop` e todo erro param as trilhas, limpam `video.srcObject`, chamam `dispose` e emitem um quadro com `cursor: null`.

- [ ] **Step 1: Escrever os testes que falham** (stream, detector e quadros falsos)

Casos: `'vai de loading a searching e tracking'`; `'desligar para todas as trilhas e descarta o detector'`; `'desligar enquanto a câmera é pedida libera a câmera quando ela chega'` (trilha parada, último status `off`); `'desligar enquanto o modelo carrega descarta o detector quando ele chega'`; `'permissão negada vira denied e não carrega o modelo'`; `'falha do modelo vira load-failed e libera a câmera'`; `'câmera desconectada vira disconnected e esconde o cursor'`; `'aba oculta não detecta e zera o punho ao voltar'` (punho por 900 ms, oculta, volta 5 s depois com punho: nenhuma ação `close` no primeiro quadro); `'pode ligar de novo depois de um erro'`.

- [ ] **Step 2:** Run `yarn test controller` — Expected: FAIL, `controller` não encontrado.
- [ ] **Step 3:** Implementar `createHandController` e `getCameraStream`.
- [ ] **Step 4:** Run `yarn test controller` — Expected: PASS.
- [ ] **Step 5:** `git add src/components/HandControl && git commit -m "feat(mao): controla câmera e ciclo de vida"`

### Task 5: Interface e integração

**Files:**
- Create: `HandControl.tsx`, `HandControl.styles.ts`; Test: `HandControl.test.tsx`
- Modify: `src/components/MenuBar/MenuBar.tsx`, `MenuBar.styles.ts`, `src/containers/Home/Home.tsx`, `Home.test.tsx`

**Interfaces — Consumes:** tudo das Tasks 2–4. **Produces:**

```ts
export function isHandControlSupported(): boolean
export function HandControl(props: {
  open: boolean // explicação visível
  onOpenChange: (open: boolean) => void
  onCloseApp: () => void
  /** Só para testes. */
  createController?: typeof createHandController
}): JSX.Element
// MenuBar recebe: onHandControl?: () => void  (ausente = sem botão)
```

**Conteúdo e comportamento**

- `MenuBar`: botão **"Usar a mão"** entre relógio e "Fale comigo", com `PanToolOutlined`, escondido em `MOBILE`.
- Explicação (MUI `Dialog`), título **"Usar a mão"**, com os quatro gestos do spec e a frase **"O vídeo é processado no seu navegador e não é enviado nem gravado."** Botões **"Agora não"** e **"Ligar câmera"**. Se já estiver ligada, o botão da barra não faz nada além de manter o painel visível.
- Painel fixo no canto inferior direito, `z-index: 1400`: vídeo espelhado por CSS (`muted`, `playsInline`), estado com `role="status"` e **"Desligar"**. Textos: "Carregando…", "Procurando sua mão", "Mão detectada".
- Erros no painel, com **"Tentar de novo"** e **"Desligar"**: `denied` "A câmera foi bloqueada. Libere o acesso nas permissões do navegador."; `no-camera` "Nenhuma câmera encontrada."; `busy` "A câmera está em uso por outro programa."; `load-failed` "Não foi possível carregar o reconhecimento da mão."; `disconnected` "A câmera foi desconectada."
- Cursor fixo, `z-index: 1500`, `pointer-events: none`, `aria-hidden`: círculo `colors.accent` com borda `colors.ink`, menor na pinça e com anel conforme `fistProgress`. Sobre um alvo com `needsMouse`, mostra **"Use o mouse para este botão"**.
- `onFrame`: `click` → `clickAt`; `scroll` → `scrollAt` com `dy * window.innerHeight`; `close` → `onCloseApp`. O cursor normalizado é multiplicado por `innerWidth/innerHeight` e limitado a 1 px das bordas.
- O estado por quadro fica dentro de `HandControl`, para não renderizar `Home` a cada quadro. Desmontar chama `stop`.
- `loadDetector: () => import('./detector').then((m) => m.createHandDetector())`.
- `Home`: `onCloseApp={() => setOpenApp(null)}`; passa `onHandControl` só se `isHandControlSupported()`.

- [ ] **Step 1: Escrever os testes que falham** (controlador falso)

Casos em `HandControl.test.tsx`: `'abrir a explicação não liga a câmera'` (`start` 0 vezes); `'Ligar câmera inicia uma vez e mostra o painel'`; `'Desligar para e remove painel e cursor'`; `'cada erro mostra seu texto e Tentar de novo reinicia'`; `'ação close chama onCloseApp'`; `'mostra o aviso sobre um alvo que exige mouse'`; `'desmontar para o controlador'`. Em `Home.test.tsx`: `'sem câmera no navegador não há botão Usar a mão'` e `'com câmera, o botão abre a explicação'`.

- [ ] **Step 2:** Run `yarn test HandControl Home` — Expected: FAIL.
- [ ] **Step 3:** Implementar os componentes e a integração.
- [ ] **Step 4:** Run `yarn test && yarn tsc --noEmit && yarn build` — Expected: tudo passa.
- [ ] **Step 5: Confirmar o pacote inicial**

Run: `for f in $(grep -oE 'assets/[^"]+\.js' dist/index.html); do grep -l 'models/hand/landmark' "dist/$f"; done`
Expected: nenhuma saída; `ls -lh dist/assets` mostra o detector em um arquivo separado.

- [ ] **Step 6: Testar no navegador, com o Tiago diante da câmera**

`yarn build && yarn preview`. Só com a mão: abrir Projetos, rolar, entrar em um projeto e fechar com o punho; abrir e fechar o menu do topo; passar sobre "Copiar e-mail" e ver o aviso. Confirmar que a luz da câmera apaga em "Desligar" e que mouse e teclado funcionam o tempo todo. Repetir com pouca luz. Ajustar as constantes de `gestures.ts` se preciso e rodar os testes de novo.

- [ ] **Step 7:** `git add src && git commit -m "feat(mao): controle do desktop com a mão"`
