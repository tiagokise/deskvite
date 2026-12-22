import { ChangeEvent, MouseEvent, ReactNode, useRef, useState } from 'react'
import { Menu, MenuItem, ListItemIcon } from '@mui/material'
import TextFieldsIcon from '@mui/icons-material/TextFields'
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import EmojiEmotionsOutlinedIcon from '@mui/icons-material/EmojiEmotionsOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import CropSquareIcon from '@mui/icons-material/CropSquare'
import CircleOutlinedIcon from '@mui/icons-material/CircleOutlined'
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule'
import { ToolButton } from '../ToolButton/ToolButton'
import type { PaintApi } from './paint/useFabricCanvas'
import { EMOJIS, ShapeKind, addEmoji, addImageFromFile, addShape, addText, deleteSelected } from './paint/insert'
import * as S from './PaintApp.styles'

const SHAPES: { kind: ShapeKind; label: string; icon: ReactNode }[] = [
  { kind: 'rect', label: 'Retângulo', icon: <CropSquareIcon /> },
  { kind: 'circle', label: 'Círculo', icon: <CircleOutlinedIcon /> },
  { kind: 'line', label: 'Linha', icon: <HorizontalRuleIcon /> },
]

export function InsertTools({ api }: { api: PaintApi }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [shapeAnchor, setShapeAnchor] = useState<HTMLElement | null>(null)
  const [emojiAnchor, setEmojiAnchor] = useState<HTMLElement | null>(null)

  // Every insert switches to "select" so the new object can be moved right away, then records history.
  const withCanvas = (fn: (canvas: NonNullable<ReturnType<PaintApi['getCanvas']>>) => void) => {
    const canvas = api.getCanvas()
    if (!canvas) return
    api.setTool('select')
    fn(canvas)
    api.commit()
  }

  const onPickImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again
    const canvas = api.getCanvas()
    if (!file || !canvas) return
    api.setTool('select')
    if (await addImageFromFile(canvas, file)) api.commit()
  }

  const open = (setter: (el: HTMLElement) => void) => (e: MouseEvent<HTMLElement>) => setter(e.currentTarget)

  return (
    <>
      <ToolButton label="Texto" onClick={() => withCanvas((c) => addText(c, api.color))}>
        <TextFieldsIcon fontSize="small" />
      </ToolButton>
      <ToolButton label="Inserir imagem" needsMouse onClick={() => fileRef.current?.click()}>
        <AddPhotoAlternateOutlinedIcon fontSize="small" />
      </ToolButton>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickImage} />
      <ToolButton label="Formas" onClick={open(setShapeAnchor)}>
        <CategoryOutlinedIcon fontSize="small" />
      </ToolButton>
      <Menu anchorEl={shapeAnchor} open={!!shapeAnchor} onClose={() => setShapeAnchor(null)}>
        {SHAPES.map((s) => (
          <MenuItem key={s.kind} onClick={() => { setShapeAnchor(null); withCanvas((c) => addShape(c, s.kind, api.color)) }}>
            <ListItemIcon>{s.icon}</ListItemIcon>
            {s.label}
          </MenuItem>
        ))}
      </Menu>
      <ToolButton label="Adesivos" onClick={open(setEmojiAnchor)}>
        <EmojiEmotionsOutlinedIcon fontSize="small" />
      </ToolButton>
      <Menu anchorEl={emojiAnchor} open={!!emojiAnchor} onClose={() => setEmojiAnchor(null)}>
        <S.EmojiGrid>
          {EMOJIS.map((emoji) => (
            <S.EmojiButton
              key={emoji}
              type="button"
              aria-label={`Adesivo ${emoji}`}
              onClick={() => { setEmojiAnchor(null); withCanvas((c) => addEmoji(c, emoji)) }}
            >
              {emoji}
            </S.EmojiButton>
          ))}
        </S.EmojiGrid>
      </Menu>
      <ToolButton label="Apagar seleção (Delete)" onClick={() => { const c = api.getCanvas(); if (c && deleteSelected(c)) api.commit() }}>
        <DeleteOutlineIcon fontSize="small" />
      </ToolButton>
    </>
  )
}
