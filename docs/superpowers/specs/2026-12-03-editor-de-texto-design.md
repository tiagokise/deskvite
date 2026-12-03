# TK System — app "Texto" (editor de texto formatado) — design curto

**Intenção:** o Tiago pediu um editor de texto. Ele escolheu a versão com formatação, para ser um segundo "brinquedo" do visitante, ao lado da Pintura, e para mostrar cuidado com tipografia no estilo mesa de estúdio.

**Abordagens consideradas:**
- *Texto simples (bloco de notas)*: pequeno, mas pouco vistoso.
- *Texto formatado com Tiptap*: **escolhida pelo Tiago**. Biblioteca leve sobre ProseMirror, carregada só quando o app abre.
- *`contentEditable` com `execCommand`*: descartada, porque é API obsoleta e inconsistente entre navegadores.

**O que faz:**
- **Barra de ferramentas:** Título 1, Título 2, Parágrafo | Negrito, Itálico, Sublinhado, Tachado | Lista, Lista numerada, Citação | Link | Desfazer, Refazer | Limpar | Baixar (.html ou .txt).
- **Estado dos botões:** cada botão mostra o estado atual (`aria-pressed`), mudando conforme a seleção.
- **Atalhos de teclado do Tiptap:** Ctrl/Cmd+B, I, U, Z.
- **Salvamento automático** no navegador (`localStorage`, chave `tk.texto`). Na primeira visita, abre com um texto de boas-vindas curto.
- **Link:** pede a URL. Sem esquema, adiciona `https://`. Bloqueia esquemas que não sejam `http`, `https` e `mailto` (por exemplo, `javascript:`).
- **Download .html:** documento completo com `<meta charset>`, título e um estilo mínimo de leitura. **Download .txt:** o texto puro.
- **Visual:** janela padrão (AppWindow), nome de arquivo "sem-titulo.rtf". Área de escrita em papel branco com largura de leitura (~70ch), títulos em Fraunces e corpo em Roboto.
- **Celular:** tela cheia como os outros apps; a barra de ferramentas quebra em linhas.

**Onde aparece:**
- dock, com o rótulo "Texto" e a cor azul-céu `#8ec5ff` (novo token `sky`), entre Pintura e Relógio;
- ícone na mesa, uma folha com "Aa";
- menu hambúrguer.

**Não-objetivos:** vários documentos, imagens no texto, colaboração, exportar para .docx ou PDF.

**Anti-objetivos:**
- O Tiptap no bundle inicial. Ele é carregado com lazy import e Suspense, como a Pintura.
- Perder o texto ao fechar a janela.
- Permitir link `javascript:`.

**Decisões minhas:**
- Usar `window.prompt` para a URL do link. É simples e acessível; dá para trocar depois por um popover.
- Ter um único documento.
- "Limpar" apaga o conteúdo e o salvamento, e pode ser desfeito com Desfazer.
