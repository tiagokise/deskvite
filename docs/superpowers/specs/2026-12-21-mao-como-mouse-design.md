# Mão como mouse — design

**Data:** 2026-12-21
**Status:** aprovado pelo Tiago em 2026-12-21

## Intenção
Permitir navegar no TK Desktop com a mão, pela webcam, usando TensorFlow.js. O Tiago quer um projeto pessoal com TensorFlow e escolheu o controle por gestos. No portfólio, o recurso também demonstra habilidade em interfaces interativas, ligadas à experiência dele com VR/AR.

## Objetivos
1. Botão **"Usar a mão"** na barra do topo. Ele abre uma explicação curta, com os gestos e o aviso de privacidade; a câmera só é pedida depois de **"Ligar câmera"**.
2. A mão move um cursor próprio, visível sobre janelas e menus.
3. Os gestos abrem apps, acionam botões, rolam janelas e fecham a janela aberta.
4. Um painel pequeno no canto mostra a câmera espelhada, o estado ("Procurando sua mão", "Mão detectada") e o botão **"Desligar"**.

## Gestos

| Gesto | Ação |
|---|---|
| Mover a mão | Move o cursor |
| Pinça curta (juntar e soltar polegar e indicador) | Clica |
| Pinça segurada, movendo para cima ou para baixo | Rola o conteúdo sob o cursor |
| Punho fechado por cerca de 1 segundo | Fecha a janela aberta |

- O clique acontece ao **soltar** a pinça, para diferenciá-lo da rolagem. O cursor fica parado durante uma pinça curta, para não escapar do alvo.
- O punho substitui a "palma aberta" da primeira ideia: a mão aberta é a posição natural ao mover o cursor e fecharia janelas sem querer.
- Um anel de progresso no cursor mostra o punho sendo contado; abrir a mão antes do fim cancela.

## Não-objetivos (primeira versão)
- Desenhar na Pintura, arrastar objetos ou digitar.
- Controlar o ArcadeMania: ele roda em um iframe de outro site.
- Celular, duas mãos e gestos treinados pelo Tiago.

## Anti-objetivos
- Deixar o portfólio mais lento para quem não usa o recurso.
- Pedir a câmera sem ação do visitante, ou mantê-la ligada depois de "Desligar".
- Atrapalhar mouse e teclado, que continuam funcionando o tempo todo.

## Restrições
- Cliques simulados não contam como ação do usuário para o navegador. Tela cheia, copiar e-mail e links em nova aba podem ser bloqueados. Nesses alvos, o cursor mostra **"Use o mouse para este botão"** em vez de falhar em silêncio.
- A câmera exige HTTPS ou localhost; a Vercel já atende a isso.

## Abordagens

| Abordagem | Prós e contras |
|---|---|
| **1. Mão como mouse** — *escolhida pelo Tiago* | Usa um modelo pronto e regras de gesto. Demonstra rápido, com pouco ou nenhum treino. |
| 2. Gestos treinados | Ensina mais sobre TensorFlow, mas exige gravar exemplos e medir erros. Pode reaproveitar esta base depois. |
| 3. Jogo de tiro ao alvo em A-Frame | Divertido, mas o jogo ainda não foi construído. |

## Como (chamadas do Claude; corrigir se discordar)
- **Biblioteca:** `@tensorflow-models/hand-pose-detection` com runtime `tfjs`, backend WebGL e modelo `lite`, uma mão. A última versão do pacote é de julho de 2023. A alternativa mantida ativamente é `@mediapipe/tasks-vision`, mas ela não usa TensorFlow.js, que é o objetivo do Tiago.
- **Troca fácil:** só um arquivo conhece a biblioteca. Ele recebe o vídeo e devolve os 21 pontos da mão.
- **Modelo no próprio site:** arquivos em `public/models/hand/`, sem depender do TF Hub em produção. Os pesos da versão `lite` somam cerca de 4 MB (medido em 2026-12-21), fora o código do TensorFlow.js.
- **Build:** o pacote importa `@mediapipe/hands`, que não oferece exports ES. Como o runtime `tfjs` não o usa, o plano deve começar provando `vite build`; se falhar, usar um alias para um módulo vazio.
- **Carregamento:** TensorFlow.js e modelo entram por `import()` somente após "Ligar câmera", como a Pintura já faz com o Fabric.
- **Código:** `src/components/HandControl/`, separado em detecção, regras de gesto (funções puras), ação na página e interface. `MenuBar` ganha o botão; `Home` informa como fechar o app aberto.
- **Precisão:** suavizar o cursor, medir a pinça em relação ao tamanho da mão e usar limites diferentes para iniciar e soltar.
- **Desempenho:** pausar a detecção com a aba oculta.
- **Disponibilidade:** esconder o botão abaixo de 768 px ou quando o navegador não oferecer câmera.

## Erros
Permissão negada, câmera ausente ou ocupada e falha ao baixar o modelo mostram uma mensagem clara com "Tentar de novo". Qualquer falha libera a câmera. Perder a mão de vista esconde o cursor e cancela o gesto em andamento, sem clicar.

## Testes
- **Automáticos (vitest):** regras de gesto com pontos simulados (pinça curta, rolagem, punho, tremor, mão perdida), clique no alvo certo e câmera liberada ao desligar.
- **Manual, com câmera real:** abrir Projetos, rolar, entrar em um projeto e fechar a janela sem tocar no mouse; repetir com pouca luz.
- **Build:** confirmar que TensorFlow.js não entra no pacote inicial.

## Fica com quem construir
Valores de sensibilidade, detalhes visuais dentro do tema atual e nomes internos.
