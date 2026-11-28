# Pintura com Fabric.js — design

## Intenção
O app **Pintura** do TK Desktop é um brinquedo para **visitantes do portfólio**. Hoje só faz traço à mão livre (`react-painter`). Queremos que seja divertido mexer: inserir imagem, texto, formas, adesivos, com tudo editável depois de colocado.

## Objetivos
- Ferramentas: **pincel** (espessura ajustável), **borracha**, **texto**, **imagem do computador**, **formas** (retângulo, círculo, linha), **adesivos emoji**, **desfazer/refazer**, **limpar**, **salvar PNG**.
- Paleta de cores atual (16 cores + seletor livre) continua; a cor vale para pincel, texto e formas.
- Objetos colocados (texto, imagem, forma, emoji) podem ser selecionados, movidos, redimensionados, girados e apagados (tecla Delete/Backspace ou botão).
- **Tamanho de página** escolhível (pedido do Tiago): "Ajustar à janela" (padrão, canvas acompanha a janela do app), Quadrado 1080×1080, Paisagem 16:9 1920×1080, Retrato 9:16 1080×1920, A4 retrato e A4 paisagem.
- **Botão de tela cheia** (pedido do Tiago) que coloca a janela da Pintura em tela cheia e volta.
- Usável sem explicação: ícones com tooltip em português.

## Não-objetivos
- Salvar/compartilhar desenhos em servidor, contas, galeria de desenhos.
- Camadas, filtros de imagem, ferramentas avançadas (balde, gradiente, curvas).
- Edição colaborativa.

## Anti-objetivos (seria falha mesmo funcionando)
- Deixar o portfólio mais lento para quem **não** abre a Pintura.
- Imagem do visitante saindo do navegador.
- Perder o desenho ao trocar de ferramenta/cor ou ao re-renderizar.

## Restrições
- Stack existente: React 18, Vite 4, TypeScript, MUI 5, styled-components.
- A janela da Pintura continua seguindo o padrão das outras (`Window`, abre/fecha pelo dock, uma app por vez).

## Abordagens consideradas
1. **Fabric.js** — *escolhida.* Modelo de objetos pronto (seleção, alças de transformação, `IText` editável no próprio canvas), serialização JSON para desfazer, export PNG. Custo ~90 KB gzip, mitigado com carregamento sob demanda.
2. **Konva / react-konva** — também orientado a objetos e mais "React", mas edição de texto e transformações precisam ser montadas à mão.
3. **Canvas 2D próprio** — mais leve, porém tudo fica "carimbado" e desfazer/texto/formas seriam escritos do zero.

Decisão do Tiago: Fabric.js com a lista completa acima.

## Como (decidido)
- Trocar `react-painter` por `fabric@7.4.0`; remover `react-painter` do `package.json`.
- `PaintApp` carregado com `React.lazy` + `import()` para o Fabric não entrar no bundle inicial.

## Chamadas minhas (corrija se discordar)
- **Desfazer/refazer:** pilha de snapshots `canvas.toJSON()` após cada alteração (limite ~30 passos).
- **Borracha:** pincel que pinta com a cor de fundo (branco). Mais simples e previsível que o pacote de borracha do Fabric; efeito visual igual para o visitante.
- **Imagem:** `<input type="file" accept="image/*">` → `FileReader` → `FabricImage`, redimensionada para caber em ~60% do canvas.
- **Texto:** o botão Texto cria um `IText` "Digite aqui" no centro, já em modo de edição (mesmo padrão das formas).
- **Formas:** clicar adiciona a forma em tamanho padrão no centro; o visitante ajusta com as alças (evita lógica de arrastar-para-desenhar).
- **Emoji:** pequeno menu com ~12 emojis; cada um entra como texto grande editável/movível.
- **Espessura:** slider MUI (1–40 px), vale para pincel e borracha.
- **Barra de ferramentas:** coluna vertical à esquerda, como hoje, com botões MUI; ferramenta ativa destacada.
- **Salvar:** `canvas.toDataURL('png')` → download `desenho.png`.
- **Redimensionar:** `ResizeObserver` no contêiner ajusta `setDimensions` sem apagar objetos.
- **Tamanho de página fixo:** a página tem o tamanho real escolhido (ex.: 1920×1080) e é exibida em escala para caber na janela, centralizada sobre fundo cinza (zoom do Fabric via `setZoom` + dimensões CSS). O PNG salvo sai no tamanho real. A4 = 1240×1754 (150 dpi).
- **Trocar tamanho com desenho na tela:** mantém os objetos onde estão (o que ficar fora da página não aparece no PNG); entra no histórico de desfazer.
- **Seletor de tamanho:** menu MUI na barra de ferramentas.
- **Tela cheia:** Fullscreen API do navegador (`element.requestFullscreen()`) na janela da Pintura; ícone alterna entre entrar/sair e acompanha `fullscreenchange` (ex.: sair com Esc). O canvas se reajusta pelo `ResizeObserver`. Se o navegador não suportar (ex.: Safari no iPhone), o botão fica oculto.

## Deixado para quem implementa
- Ícones exatos, layout fino da barra, lista de emojis, atalhos de teclado além de Delete e Ctrl/Cmd+Z / Shift+Ctrl/Cmd+Z.
- Organização interna dos arquivos (ex.: hook `useFabricCanvas`, componente `PaintToolbar`).
