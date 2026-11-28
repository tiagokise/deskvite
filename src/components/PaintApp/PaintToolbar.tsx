import type { ChangeEvent, ReactNode } from 'react'
import { Fab, Slider, Tooltip } from '@mui/material'
import PanToolAltIcon from '@mui/icons-material/PanToolAlt'
import BrushIcon from '@mui/icons-material/Brush'
import CleaningServicesIcon from '@mui/icons-material/CleaningServices'
import FormatColorFillIcon from '@mui/icons-material/FormatColorFill'
import UndoIcon from '@mui/icons-material/Undo'
import RedoIcon from '@mui/icons-material/Redo'
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep'
import SaveTwoToneIcon from '@mui/icons-material/SaveTwoTone'
import type { PaintApi, Tool } from './paint/useFabricCanvas'
import * as S from './PaintApp.styles'

type PaintToolbarProps = {
  api: PaintApi
  swatchColors: string[]
  /** Extra controls rendered after the tool buttons. */
  extra?: ReactNode
}

const TOOLS: { id: Tool; label: string; icon: ReactNode }[] = [
  { id: 'select', label: 'Selecionar e mover', icon: <PanToolAltIcon /> },
  { id: 'brush', label: 'Pincel', icon: <BrushIcon /> },
  { id: 'eraser', label: 'Borracha', icon: <CleaningServicesIcon /> },
]

export function PaintToolbar({ api, swatchColors, extra }: PaintToolbarProps) {
  return (
    <S.Toolbar>
      {TOOLS.map((t) => (
        <Tooltip key={t.id} title={t.label} placement="right">
          <Fab
            size="small"
            color={api.tool === t.id ? 'secondary' : 'primary'}
            aria-label={t.label}
            aria-pressed={api.tool === t.id}
            onClick={() => api.setTool(t.id)}
          >
            {t.icon}
          </Fab>
        </Tooltip>
      ))}
      {extra}
      <Tooltip title="Escolher cor" placement="right">
        <Fab size="small" color="primary" aria-label="Escolher cor">
          <S.ColorInput type="color" value={api.color} onChange={(e: ChangeEvent<HTMLInputElement>) => api.setColor(e.target.value)} />
          <FormatColorFillIcon />
        </Fab>
      </Tooltip>
      <S.SwatchWrapper>
        {swatchColors.map((c) => (
          <S.Swatch
            key={c}
            role="button"
            aria-label={`Cor ${c}`}
            $selected={api.color.toLowerCase() === c.toLowerCase()}
            style={{ background: c }}
            onClick={() => api.setColor(c)}
          />
        ))}
      </S.SwatchWrapper>
      <Tooltip title={`Espessura: ${api.brushWidth}px`} placement="right">
        <S.SliderWrapper>
          <Slider
            orientation="vertical"
            sx={{
              height: 100,
              // Thumb diameter mirrors the brush width (min 8px so it stays grabbable).
              '& .MuiSlider-thumb': {
                width: Math.max(8, api.brushWidth),
                height: Math.max(8, api.brushWidth),
                transition: 'width 0.1s, height 0.1s, box-shadow 0.15s',
                // Thin halo so it doesn't hide the size preview.
                '&:hover, &.Mui-focusVisible, &.Mui-active': { boxShadow: '0 0 0 4px rgba(25, 118, 210, 0.2)' },
              },
            }}
            min={1}
            max={40}
            value={api.brushWidth}
            onChange={(_e, v) => api.setBrushWidth(v as number)}
            aria-label="Espessura do pincel"
          />
        </S.SliderWrapper>
      </Tooltip>
      <Tooltip title="Desfazer (Ctrl/Cmd+Z)" placement="right">
        <span>
          <Fab size="small" color="primary" aria-label="Desfazer" disabled={!api.canUndo} onClick={api.undo}>
            <UndoIcon />
          </Fab>
        </span>
      </Tooltip>
      <Tooltip title="Refazer (Shift+Ctrl/Cmd+Z)" placement="right">
        <span>
          <Fab size="small" color="primary" aria-label="Refazer" disabled={!api.canRedo} onClick={api.redo}>
            <RedoIcon />
          </Fab>
        </span>
      </Tooltip>
      <Tooltip title="Limpar tudo" placement="right">
        <Fab size="small" color="primary" aria-label="Limpar tudo" onClick={api.clear}>
          <DeleteSweepIcon />
        </Fab>
      </Tooltip>
      <Tooltip title="Salvar como PNG" placement="right">
        <Fab size="small" color="primary" aria-label="Salvar como PNG" onClick={api.save}>
          <SaveTwoToneIcon />
        </Fab>
      </Tooltip>
    </S.Toolbar>
  )
}
