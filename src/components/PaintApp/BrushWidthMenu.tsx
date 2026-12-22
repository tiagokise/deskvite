import { useState } from 'react'
import { Button, Popover, Slider, Tooltip } from '@mui/material'
import { colors, fonts } from '../../styles/theme'
import type { PaintApi } from './paint/useFabricCanvas'
import * as S from './PaintApp.styles'

/**
 * Brush width: a compact button (dot preview + "Npx") that opens a popover with the slider.
 * Keeping the slider out of the toolbar avoids clipping its value label and stops a swipe
 * across the phone toolbar from changing the width instead of scrolling.
 */
export function BrushWidthMenu({ api }: { api: PaintApi }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const dot = Math.min(api.brushWidth, 20)
  return (
    <>
      <Tooltip title="Espessura do pincel">
        <Button
          size="small"
          aria-label={`Espessura do pincel: ${api.brushWidth}px`}
          aria-haspopup="dialog"
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={{ color: colors.ink, fontFamily: fonts.mono, fontSize: 12, borderRadius: '6px', minWidth: 0, px: 1, gap: 1, flexShrink: 0 }}
        >
          <S.WidthPreview aria-hidden="true">
            <span style={{ width: dot, height: dot, background: api.tool === 'eraser' ? colors.white : api.color }} />
          </S.WidthPreview>
          {api.brushWidth}px
        </Button>
      </Tooltip>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { p: 2, pt: 1, border: `2px solid ${colors.ink}`, boxShadow: `4px 4px 0 ${colors.ink}`, borderRadius: '8px' } } }}
      >
        <S.PopoverLabel>Espessura: {api.brushWidth}px</S.PopoverLabel>
        <Slider
          data-needs-mouse
          min={1}
          max={40}
          value={api.brushWidth}
          onChange={(_e, v) => api.setBrushWidth(v as number)}
          aria-label="Espessura do pincel"
          sx={{ width: 200, color: colors.ink, display: 'block' }}
        />
      </Popover>
    </>
  )
}
