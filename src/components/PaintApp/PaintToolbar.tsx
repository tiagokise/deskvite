import type { ChangeEvent, ReactNode } from 'react'
import { Button, Tooltip } from '@mui/material'
import PanToolAltOutlinedIcon from '@mui/icons-material/PanToolAltOutlined'
import BrushOutlinedIcon from '@mui/icons-material/BrushOutlined'
import CleaningServicesOutlinedIcon from '@mui/icons-material/CleaningServicesOutlined'
import UndoIcon from '@mui/icons-material/Undo'
import RedoIcon from '@mui/icons-material/Redo'
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined'
import DownloadIcon from '@mui/icons-material/Download'
import { ToolButton, ToolDivider } from '../ToolButton/ToolButton'
import type { PaintApi, Tool } from './paint/useFabricCanvas'
import { InsertTools } from './InsertTools'
import { PageSizeMenu } from './PageSizeMenu'
import { BrushWidthMenu } from './BrushWidthMenu'
import * as S from './PaintApp.styles'

export const SWATCHES = [
  '#000000', '#FFFFFF', '#FF5B2E', '#FFD34D', '#7FD1B9', '#B9A7F5',
  '#8EC5FF', '#E63946', '#2A9D8F', '#1D4ED8', '#8D5524', '#9CA3AF',
]

const TOOLS: { id: Tool; label: string; icon: ReactNode }[] = [
  { id: 'select', label: 'Selecionar e mover', icon: <PanToolAltOutlinedIcon fontSize="small" /> },
  { id: 'brush', label: 'Pincel', icon: <BrushOutlinedIcon fontSize="small" /> },
  { id: 'eraser', label: 'Borracha', icon: <CleaningServicesOutlinedIcon fontSize="small" /> },
]

/** Single top toolbar: tools | insert | color | width | history | page | save. */
export function PaintToolbar({ api }: { api: PaintApi }) {
  return (
    <S.Toolbar role="toolbar" aria-label="Ferramentas de pintura">
      {TOOLS.map((t) => (
        <ToolButton key={t.id} label={t.label} active={api.tool === t.id} onClick={() => api.setTool(t.id)}>
          {t.icon}
        </ToolButton>
      ))}
      <ToolDivider />
      <InsertTools api={api} />
      <ToolDivider />

      <S.Group>
        <Tooltip title="Escolher qualquer cor">
          <S.ColorWell style={{ background: api.color }}>
            <S.ColorInput
              type="color"
              aria-label="Escolher cor"
              value={api.color}
              onChange={(e: ChangeEvent<HTMLInputElement>) => api.setColor(e.target.value)}
            />
          </S.ColorWell>
        </Tooltip>
        <S.Swatches>
          {SWATCHES.map((c) => (
            <S.Swatch
              key={c}
              type="button"
              aria-label={`Cor ${c}`}
              aria-pressed={api.color.toLowerCase() === c.toLowerCase()}
              style={{ background: c }}
              onClick={() => api.setColor(c)}
            />
          ))}
        </S.Swatches>
      </S.Group>
      <ToolDivider />

      <BrushWidthMenu api={api} />
      <ToolDivider />

      <ToolButton label="Desfazer (Ctrl/Cmd+Z)" disabled={!api.canUndo} onClick={api.undo}><UndoIcon fontSize="small" /></ToolButton>
      <ToolButton label="Refazer (Shift+Ctrl/Cmd+Z)" disabled={!api.canRedo} onClick={api.redo}><RedoIcon fontSize="small" /></ToolButton>
      <ToolButton label="Limpar tudo" onClick={api.clear}><DeleteSweepOutlinedIcon fontSize="small" /></ToolButton>
      <ToolDivider />
      <PageSizeMenu api={api} />

      <S.Spacer />
      <Button variant="contained" color="secondary" size="small" startIcon={<DownloadIcon />} onClick={api.save} sx={{ flexShrink: 0 }}>
        Salvar PNG
      </Button>
    </S.Toolbar>
  )
}
