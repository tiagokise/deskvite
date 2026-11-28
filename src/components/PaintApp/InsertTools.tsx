import { ChangeEvent, MouseEvent, ReactNode, useRef, useState } from 'react'
import { Fab, Menu, MenuItem, ListItemIcon, Tooltip } from '@mui/material'
import TextFieldsIcon from '@mui/icons-material/TextFields'
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate'
import CategoryIcon from '@mui/icons-material/Category'
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions'
import DeleteIcon from '@mui/icons-material/Delete'
import CropSquareIcon from '@mui/icons-material/CropSquare'
import CircleOutlinedIcon from '@mui/icons-material/CircleOutlined'
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule'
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
      <Tooltip title="Texto" placement="right">
        <Fab size="small" color="primary" aria-label="Texto" onClick={() => withCanvas((c) => addText(c, api.color))}>
          <TextFieldsIcon />
        </Fab>
      </Tooltip>
      <Tooltip title="Inserir imagem do computador" placement="right">
        <Fab size="small" color="primary" aria-label="Inserir imagem" onClick={() => fileRef.current?.click()}>
          <AddPhotoAlternateIcon />
        </Fab>
      </Tooltip>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickImage} />
      <Tooltip title="Formas" placement="right">
        <Fab size="small" color="primary" aria-label="Formas" onClick={open(setShapeAnchor)}>
          <CategoryIcon />
        </Fab>
      </Tooltip>
      <Menu anchorEl={shapeAnchor} open={!!shapeAnchor} onClose={() => setShapeAnchor(null)}>
        {SHAPES.map((s) => (
          <MenuItem
            key={s.kind}
            onClick={() => { setShapeAnchor(null); withCanvas((c) => addShape(c, s.kind, api.color)) }}
          >
            <ListItemIcon>{s.icon}</ListItemIcon>
            {s.label}
          </MenuItem>
        ))}
      </Menu>
      <Tooltip title="Adesivos" placement="right">
        <Fab size="small" color="primary" aria-label="Adesivos" onClick={open(setEmojiAnchor)}>
          <EmojiEmotionsIcon />
        </Fab>
      </Tooltip>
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
      <Tooltip title="Apagar seleção (Delete)" placement="right">
        <Fab
          size="small"
          color="primary"
          aria-label="Apagar seleção"
          onClick={() => { const c = api.getCanvas(); if (c && deleteSelected(c)) api.commit() }}
        >
          <DeleteIcon />
        </Fab>
      </Tooltip>
    </>
  )
}
