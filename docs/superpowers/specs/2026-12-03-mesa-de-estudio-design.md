# TK System — direção visual "mesa de estúdio" + app Jogos — design

## Intenção
O Tiago pediu para melhorar a experiência e o design do TK System e adicionar os jogos do ArcadeMania. Ele aprovou a direção "mesa de estúdio", vista num esboço em 2026-12-03. O público continua sendo recrutadores (ver `2026-12-03-portfolio-recrutadores-design.md`): o design deve mostrar o olhar de designer dele e, ao mesmo tempo, deixar contato, currículo e projetos a um clique.

## Direção aprovada (do esboço)
- **Fundo:** papel creme `#f4f0e8` com grade de pontos `#d6cfc2` (16px). O app "Fundos" (Galeria) continua trocando o fundo.
- **Barra do topo** preta `#1a1a1a`:
  - logo "TK●system", com o ponto em laranja;
  - atalhos de texto Sobre mim · Projetos · Jogos;
  - data e hora em fonte mono ("qua 3 dez · 15:42"; o clique abre o Relógio);
  - botão "Fale comigo" em pílula laranja `#ff5b2e`.
- **Janelas:**
  - corpo branco, contorno preto de 2px, cantos de 8px e sombra sólida deslocada `6px 6px 0 #1a1a1a` (sem desfoque);
  - barra de título com bolinhas coloridas e nome de arquivo em mono (ex.: "sobre-mim.txt");
  - nome do Tiago em serifada.
- **Ícones na mesa** (coluna à esquerda): pastas coloridas Projetos (amarelo `#ffd34d`), Jogos (menta `#7fd1b9`), Currículo (folha "PDF"; faz o download) e Pintura (lilás `#b9a7f5`).
- **Post-it** amarelo levemente girado, com a disponibilidade (`perfil.disponibilidade`).
- **Dock** branco com contorno e sombra sólida. Cada app tem um quadrado colorido com rótulo embaixo, nesta ordem: Sobre (laranja), Projetos (amarelo), Jogos (menta), Pintura (lilás), Relógio (branco), Fundos (branco).
- **Jogos:** app novo que abre o ArcadeMania (`https://games-psi-fawn.vercel.app`) num iframe dentro de uma janela grande. Tem botão de tela cheia (mesmo mecanismo da Pintura) e link "Abrir em nova aba". Já verifiquei: o site não envia `X-Frame-Options` nem `frame-ancestors`.
- **Celular** (<768px):
  - janelas em tela cheia entre a barra e o dock;
  - dock em faixa rolável;
  - atalhos de texto da barra, ícones da mesa e post-it ficam ocultos; o menu hambúrguer cobre a navegação.

## Não-objetivos
- Copiar jogos ou código do ArcadeMania; o jogo roda no site dele.
- Várias janelas abertas ao mesmo tempo, arrastar janelas novas, modo escuro.

## Anti-objetivos
- Visual bonito que esconda contato ou currículo.
- Fontes ou imagens que deixem a abertura lenta. Fabric continua lazy; o iframe só carrega ao abrir Jogos.
- Animação que incomode (respeitar `prefers-reduced-motion`).

## Abordagens consideradas
1. **Tokens em um arquivo e restyle dos componentes existentes** — escolhida. `src/styles/theme.ts` reúne cores, fontes, sombra e alturas. Os componentes já existentes (AppWindow, Window, MenuBar, AppMenu, Sobre, Projetos) passam a usar esses tokens, e o MUI ganha um `ThemeProvider` alinhado a eles (botões em pílula, sem caixa alta).
2. Reescrever com outra lib de UI — descartada: troca de base sem ganho para o recrutador.
3. Só CSS global — descartada: o MUI continuaria azul e as cores ficariam espalhadas.

## Decisões minhas (o Tiago delegou)
- **Fontes:** Fraunces (serifada, nome e títulos de destaque) e IBM Plex Mono (metadados), via `@fontsource`; corpo continua Roboto.
- **Jogos na janela:** sem fullscreen ela ocupa a área da mesa acima do dock. Com fullscreen, ocupa a tela toda, como a Pintura. O iframe só existe enquanto o app está aberto.
- **Ícones da mesa** abrem com um clique, não duplo clique (é web e funciona no toque).
- **Nome de arquivo** na barra da janela é decorativo (`aria-hidden`); o rótulo acessível continua sendo o título ("Sobre mim").
- **A URL dos jogos** fica em `perfil.ts` (`jogos.url`) e é validada pelo teste de dados.
- **Animação:** janela entra com fade/scale de 120ms, desligada com `prefers-reduced-motion: reduce`.
- **DOCK_HEIGHT** vira um token único usado por todas as janelas, para não haver números soltos (92, 170px).
