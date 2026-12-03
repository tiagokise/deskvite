# TK Desktop para recrutadores — design

## Intenção
O TK Desktop é o portfólio do Tiago com cara de sistema operacional. Público principal: **recrutadores**. Objetivo: que **entrem em contato**. A interface de SO continua (é o diferencial e prova de habilidade), mas não pode esconder as três respostas que um recrutador procura em menos de um minuto: **quem é**, **o que já construiu**, **como falar com ele**.

## Estado atual (relevante)
- `Home.tsx` controla qual app está aberto (`openApp`, um por vez): `clock`, `paint`, `gallery`, `site`.
- Dock (`AppMenu`): Informações (abre `SiteTk`, iframe do site de 2019), Relógio, **Trabalhos (em breve)** desabilitado, Pintura, Galeria/papel de parede.
- `MenuBar`: menu hambúrguer com itens placeholder (Profile / My account / Logout), título "TK System", relógio central.
- Janelas: componente `Window` + estilos por app; Relógio e Site usam `react-rnd`.
- `index.html`: `lang="en"`, título "Vite + React + TS", favicon do Vite.
- Testes: vitest 0.34 (jsdom disponível para componentes, padrão `// @vitest-environment jsdom`).
- Layout não foi pensado para celular.

## Objetivos
1. **Janela "Sobre mim"** abre sozinha ao carregar o site: foto, nome, cargo, resumo curto (2–3 linhas), principais tecnologias e três botões: **Ver projetos**, **Baixar currículo** (PDF), **Entrar em contato**.
2. **App Projetos** (substitui "Trabalhos (em breve)"): grade com 4–6 projetos escolhidos; clicar abre o detalhe na mesma janela (com "voltar"): imagem, problema que resolve, destaques, tecnologias, links **Ver online** e **Código**, e os botões de contato no fim.
3. **Contato por botões diretos** (decisão do Tiago): e-mail (com botão **copiar**), LinkedIn, GitHub e WhatsApp (opcional — só aparece se preenchido). Disponível em "Sobre mim", no fim de cada projeto e num botão **"Fale comigo"** sempre visível na barra do topo.
4. **Conteúdo num arquivo de dados** tipado (decisão do Tiago): `src/data/perfil.ts`. Começa com conteúdo de **exemplo** claramente marcado; o Tiago troca depois (textos, foto, PDF, imagens).
5. **Celular**: abaixo de 768 px, janelas abrem em tela cheia (entre a barra do topo e o dock), sem arrastar; dock rolável se não couber.
6. **Acabamento**: `lang="pt-BR"`, título da aba e meta tags de compartilhamento (Open Graph/Twitter) com nome e cargo, favicon próprio; menu do topo com itens reais.

## Não-objetivos
- Formulário de contato, backend, CMS, integração automática com GitHub.
- Blog, analytics, múltiplos idiomas.
- Gerenciador de janelas com várias abertas ao mesmo tempo (continua uma por vez).
- Refazer visual geral (cores/tema) além do necessário para as novas janelas.

## Anti-objetivos (falha mesmo funcionando)
- Recrutador não acha contato ou currículo sem procurar.
- Site lento para abrir (ex.: imagens pesadas sem otimização, Fabric no bundle inicial).
- Conteúdo de exemplo ir para produção sem o Tiago perceber.
- Quebrado ou ilegível no celular.

## Abordagens consideradas (conteúdo)
1. **Arquivo de dados tipado no código** — *escolhida pelo Tiago.* Simples, estático, rápido; TypeScript acusa campo faltando; editar = mudar arquivo + publicar.
2. **GitHub automático** — descartada: descrição curta de repositório não conta o problema resolvido; projetos fora do GitHub ficariam de fora.
3. **CMS (Notion/Contentful)** — descartada: infraestrutura demais para 4–6 projetos que mudam pouco.

## Como (decidido)
- **Publicação: Vercel**, com deploy automático a cada push (resposta do Tiago). Por isso a proteção contra exemplo é a faixa visível, não só log.
- LinkedIn do Tiago: `https://www.linkedin.com/in/tiago-k-883271147/` (dado real, não exemplo).
- URL pública do site: `https://deskvite-gold.vercel.app` (dado real) — vai em `perfil.site.url`, base das meta tags e do `og:image`.
- Contato: só links diretos (`mailto:`, `https://linkedin.com/...`, `https://github.com/...`, `https://wa.me/<número>`), sem serviço externo.
- Dados em `src/data/perfil.ts`; imagens de projetos em `public/projetos/`; currículo em `public/curriculo.pdf`; foto em `public/foto.jpg`.

## Chamadas minhas (corrija se discordar)
- **Formato dos dados:**
  ```ts
  type Contatos = { email: string; linkedin: string; github: string; whatsapp?: string } // whatsapp só dígitos com DDI, ex. "5511999999999"
  type Perfil = { nome: string; cargo: string; resumo: string; foto: string; tecnologias: string[]; localizacao?: string; curriculo: string; contatos: Contatos; exemplo: boolean }
  type Projeto = { id: string; titulo: string; resumo: string; problema: string; destaques: string[]; tecnologias: string[]; imagem: string; links: { online?: string; codigo?: string }; exemplo: boolean }
  export const perfil: Perfil; export const projetos: Projeto[] // ordem do array = ordem de exibição
  ```
- **Proteção contra exemplo em produção:** cada item (perfil, cada projeto, dados do site) tem `exemplo: true` enquanto for placeholder. Itens de exemplo exibem um selo discreto "exemplo"; o `vite build` imprime aviso no terminal listando o que ainda é exemplo; e, como deploy automático ninguém lê log, **no build de produção com qualquer `exemplo: true` aparece uma faixa visível no topo** ("Conteúdo de exemplo — edite src/data/perfil.ts"). Nenhum teste nem build falha, para não bloquear o Tiago enquanto ele preenche o conteúdo.
- **Meta tags geradas do arquivo de dados** (revisa a ideia anterior de escrever à mão): `perfil.ts` ganha `site: { url: string; titulo: string; descricao: string; exemplo: boolean }`; um plugin Vite pequeno (`transformIndexHtml`) injeta `<title>`, `description`, `og:*`, `og:url` e `og:image` **absoluto** (`<base>/og.png`), porque LinkedIn/WhatsApp exigem URL absoluta para mostrar a imagem. `<base>` = `perfil.site.url` se preenchido; senão `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` (variável que a Vercel fornece no build); sem nenhum dos dois (build local), usa caminho relativo e o build avisa no terminal.
- **Conteúdo inicial real (do LinkedIn do Tiago, marcado `exemplo: false` só depois que ele aprovar o texto):** nome "Tiago Kiseliauskas"; cargo "Tech Lead · Desenvolvedor Full Stack"; São Paulo, Brasil; tecnologias de destaque React, Next.js, A-Frame, Realidade Virtual e Aumentada (VR/AR) — demais tecnologias a confirmar; na Eureka Digital desde 2020; formação em Design Gráfico (Escola Panamericana de Arte) e 15 anos como designer. Resumo começa pela versão "foco no diferencial" ajustada ao perfil real.
- **Candidatos a projetos** (Tiago confirma e descreve): PixDay — Controle de Mesada (`https://pixday.vercel.app`), plataforma Eureka Digital (`https://www.eurekadigital.app`, projeto da empresa — Tiago decide se pode mostrar e o que fez nele), e o próprio TK Desktop. Os demais slots começam como exemplo.
- **Validação dos dados (teste vitest):** ids únicos; e-mail com formato válido; links começam com `https://`; WhatsApp só dígitos; todo `imagem`/`foto`/`curriculo` aponta para arquivo existente em `public/`; ao menos 1 projeto.
- **Sobre mim abre a cada visita** (não só na primeira): recrutador geralmente visita uma vez; simples e previsível. Pode ser fechada; o ícone ℹ do dock reabre.
- **"Informações" (ℹ) passa a abrir "Sobre mim"**; `SiteTk` (iframe 2019) é removido. `BackgroundPreferences` (já sem uso) também.
- **"Fale comigo"** na barra do topo abre um menu suspenso (MUI `Menu`) com os botões de contato; "copiar e-mail" mostra confirmação breve ("E-mail copiado!", MUI `Snackbar`). Se a área de transferência falhar, cai para abrir `mailto:`.
- **Menu hambúrguer** do topo: Sobre mim, Projetos, Baixar currículo, Fale comigo (remove Profile/My account/Logout).
- **Botão do dock "Projetos"** usa o ícone de maleta atual, habilitado, tooltip "Projetos".
- **Botões de ação na janela "Sobre mim"**: Ver projetos (troca para app Projetos), Baixar currículo (`<a href download>`), Entrar em contato (abre o mesmo menu de contatos ancorado no botão).
- **Detalhe do projeto**: navegação interna do app (estado local `projetoAberto`), sem mudar a URL. Fechar e reabrir volta para a grade.
- **Imagens**: `loading="lazy"`, `alt` com o título do projeto; recomendação documentada no arquivo de dados: até ~200 KB, 1200×750 (16:10) WebP/JPG.
- **Celular**: `@media (max-width: 767px)` — janelas `position: fixed; inset: <altura topo> 0 <altura dock> 0`, sem bordas arredondadas; `react-rnd` com `disableDragging` em telas pequenas (Relógio); Pintura já ocupa a janela. Abrir "Sobre mim" no celular também é automático.
- **Meta tags**: geradas do `perfil.site` (ver acima). Título de exemplo "Tiago K — Frontend Developer" até o Tiago confirmar; `og.png` 1200×630 placeholder em `public/`; `twitter:card=summary_large_image`. Favicon: o `src/assets/favicon.ico` existente, movido para `public/`.
- **Acessibilidade**: janelas com `role="dialog"` e `aria-labelledby`; botões de contato com texto/aria-label; foco vai para a janela ao abrir.
- **Testes**: validação do arquivo de dados (acima) + testes jsdom do app Projetos (grade → detalhe → voltar; links presentes) e do menu de contato (copiar e-mail chama a área de transferência; WhatsApp ausente quando não preenchido).

## Deixado para quem implementa
- Layout fino das janelas novas (dentro do padrão visual atual: MUI + styled-components, janelas cinza arredondadas).
- Nomes internos de componentes/arquivos além dos citados.
- Tamanho exato das janelas no desktop (devem caber em 1366×768 sem rolagem para o conteúdo principal do "Sobre mim").
