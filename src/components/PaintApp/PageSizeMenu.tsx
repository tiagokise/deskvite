import { useState } from 'react'
import { Button, ListItemIcon, Menu, MenuItem, Tooltip } from '@mui/material'
import AspectRatioIcon from '@mui/icons-material/AspectRatio'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import CheckIcon from '@mui/icons-material/Check'
import { colors, fonts } from '../../styles/theme'
import type { PaintApi } from './paint/useFabricCanvas'
import { PAGE_SIZES } from './paint/pageSizes'

export function PageSizeMenu({ api }: { api: PaintApi }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const current = PAGE_SIZES.find((p) => p.id === api.pageSize)
  return (
    <>
      <Tooltip title="Tamanho da página">
        <Button
          size="small"
          aria-label={`Tamanho da página: ${current?.label ?? ''}`}
          aria-haspopup="menu"
          startIcon={<AspectRatioIcon fontSize="small" />}
          endIcon={<ArrowDropDownIcon />}
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={{ color: colors.ink, fontFamily: fonts.mono, fontSize: 12, borderRadius: '6px', flexShrink: 0, whiteSpace: 'nowrap', px: 1 }}
        >
          {current?.label}
        </Button>
      </Tooltip>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {PAGE_SIZES.map((p) => (
          <MenuItem key={p.id} selected={api.pageSize === p.id} onClick={() => { setAnchor(null); api.setPageSize(p.id) }}>
            <ListItemIcon>{api.pageSize === p.id && <CheckIcon fontSize="small" />}</ListItemIcon>
            {p.label}
            {p.width && <span style={{ marginLeft: 8, opacity: 0.6, fontSize: 13 }}>{p.width}×{p.height}</span>}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
