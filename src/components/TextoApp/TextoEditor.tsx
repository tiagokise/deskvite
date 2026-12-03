import { useState, type ReactNode } from 'react'
import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Placeholder } from '@tiptap/extensions'
import { IconButton, Menu, MenuItem, Tooltip } from '@mui/material'
import FormatBoldIcon from '@mui/icons-material/FormatBold'
import FormatItalicIcon from '@mui/icons-material/FormatItalic'
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined'
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered'
import FormatQuoteIcon from '@mui/icons-material/FormatQuote'
import LinkIcon from '@mui/icons-material/Link'
import UndoIcon from '@mui/icons-material/Undo'
import RedoIcon from '@mui/icons-material/Redo'
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined'
import DownloadIcon from '@mui/icons-material/Download'
import { colors, fonts } from '../../styles/theme'
import { WELCOME_HTML, buildHtmlDocument, loadTexto, normalizeUrl, saveTexto } from './texto'
import * as S from './TextoApp.styles'

function download(content: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

type ToolProps = { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }

function Tool({ label, active, disabled, onClick, children }: ToolProps) {
  return (
    <Tooltip title={label}>
      <span>
        <IconButton
          size="small"
          aria-label={label}
          aria-pressed={active === undefined ? undefined : active}
          disabled={disabled}
          onClick={onClick}
          sx={{
            color: colors.ink,
            borderRadius: '6px',
            ...(active && { backgroundColor: colors.yellow, '&:hover': { backgroundColor: colors.yellow } }),
          }}
        >
          {children}
        </IconButton>
      </span>
    </Tooltip>
  )
}

function TextTool({ label, text, active, onClick }: { label: string; text: string; active: boolean; onClick: () => void }) {
  return (
    <Tool label={label} active={active} onClick={onClick}>
      <span style={{ fontFamily: fonts.mono, fontSize: 13, fontWeight: 500, minWidth: 20 }}>{text}</span>
    </Tool>
  )
}

function setLink(editor: Editor) {
  const current = editor.getAttributes('link').href as string | undefined
  const input = window.prompt('Endereço do link (deixe vazio para remover):', current ?? 'https://')
  if (input === null) return
  if (!input.trim() || input.trim() === 'https://') {
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
    return
  }
  const href = normalizeUrl(input)
  if (!href) {
    window.alert('Use um endereço http(s) ou mailto.')
    return
  }
  editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
}

/** Rich-text editor (Tiptap). Loaded lazily by TextoApp so ProseMirror stays out of the first bundle. */
export default function TextoEditor() {
  const [downloadAnchor, setDownloadAnchor] = useState<HTMLElement | null>(null)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2] },
        link: { openOnClick: false, autolink: true, protocols: ['mailto'], defaultProtocol: 'https' },
      }),
      Placeholder.configure({ placeholder: 'Escreva algo…' }),
    ],
    content: loadTexto() ?? WELCOME_HTML,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor }) => saveTexto(editor.getHTML()),
    editorProps: { attributes: { 'aria-label': 'Texto', role: 'textbox', 'aria-multiline': 'true' } },
  })

  if (!editor) return null
  const chain = () => editor.chain().focus()

  return (
    <S.Layout>
      <S.Toolbar role="toolbar" aria-label="Formatação">
        <TextTool label="Título 1" text="H1" active={editor.isActive('heading', { level: 1 })} onClick={() => chain().toggleHeading({ level: 1 }).run()} />
        <TextTool label="Título 2" text="H2" active={editor.isActive('heading', { level: 2 })} onClick={() => chain().toggleHeading({ level: 2 }).run()} />
        <TextTool label="Parágrafo" text="¶" active={editor.isActive('paragraph')} onClick={() => chain().setParagraph().run()} />
        <S.Divider aria-hidden="true" />
        <Tool label="Negrito" active={editor.isActive('bold')} onClick={() => chain().toggleBold().run()}><FormatBoldIcon fontSize="small" /></Tool>
        <Tool label="Itálico" active={editor.isActive('italic')} onClick={() => chain().toggleItalic().run()}><FormatItalicIcon fontSize="small" /></Tool>
        <Tool label="Sublinhado" active={editor.isActive('underline')} onClick={() => chain().toggleUnderline().run()}><FormatUnderlinedIcon fontSize="small" /></Tool>
        <Tool label="Tachado" active={editor.isActive('strike')} onClick={() => chain().toggleStrike().run()}><StrikethroughSIcon fontSize="small" /></Tool>
        <S.Divider aria-hidden="true" />
        <Tool label="Lista" active={editor.isActive('bulletList')} onClick={() => chain().toggleBulletList().run()}><FormatListBulletedIcon fontSize="small" /></Tool>
        <Tool label="Lista numerada" active={editor.isActive('orderedList')} onClick={() => chain().toggleOrderedList().run()}><FormatListNumberedIcon fontSize="small" /></Tool>
        <Tool label="Citação" active={editor.isActive('blockquote')} onClick={() => chain().toggleBlockquote().run()}><FormatQuoteIcon fontSize="small" /></Tool>
        <Tool label="Link" active={editor.isActive('link')} onClick={() => setLink(editor)}><LinkIcon fontSize="small" /></Tool>
        <S.Divider aria-hidden="true" />
        <Tool label="Desfazer" disabled={!editor.can().undo()} onClick={() => chain().undo().run()}><UndoIcon fontSize="small" /></Tool>
        <Tool label="Refazer" disabled={!editor.can().redo()} onClick={() => chain().redo().run()}><RedoIcon fontSize="small" /></Tool>
        <Tool label="Limpar tudo" onClick={() => { editor.commands.clearContent(true); editor.commands.focus() }}><DeleteSweepOutlinedIcon fontSize="small" /></Tool>
        <Tool label="Baixar" onClick={() => setDownloadAnchor(document.querySelector<HTMLElement>('[aria-label="Baixar"]'))}>
          <DownloadIcon fontSize="small" />
        </Tool>
        <Menu anchorEl={downloadAnchor} open={!!downloadAnchor} onClose={() => setDownloadAnchor(null)}>
          <MenuItem
            onClick={() => {
              setDownloadAnchor(null)
              download(buildHtmlDocument(editor.getHTML(), 'Texto'), 'texto.html', 'text/html;charset=utf-8')
            }}
          >
            Baixar .html (com formatação)
          </MenuItem>
          <MenuItem
            onClick={() => {
              setDownloadAnchor(null)
              download(editor.getText({ blockSeparator: '\n\n' }), 'texto.txt', 'text/plain;charset=utf-8')
            }}
          >
            Baixar .txt (só o texto)
          </MenuItem>
        </Menu>
      </S.Toolbar>
      <S.Page>
        <EditorContent editor={editor} />
      </S.Page>
    </S.Layout>
  )
}
