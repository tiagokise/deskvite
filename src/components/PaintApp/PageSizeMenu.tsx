import { useState } from 'react'
import { Fab, ListItemIcon, Menu, MenuItem, Tooltip } from '@mui/material'
import AspectRatioIcon from '@mui/icons-material/AspectRatio'
import CheckIcon from '@mui/icons-material/Check'
import type { PaintApi } from './paint/useFabricCanvas'
import { PAGE_SIZES } from './paint/pageSizes'

export function PageSizeMenu({ api }: { api: PaintApi }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <>
      <Tooltip title="Tamanho da página" placement="right">
        <Fab size="small" color="primary" aria-label="Tamanho da página" onClick={(e) => setAnchor(e.currentTarget)}>
          <AspectRatioIcon />
        </Fab>
      </Tooltip>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {PAGE_SIZES.map((p) => (
          <MenuItem
            key={p.id}
            selected={api.pageSize === p.id}
            onClick={() => { setAnchor(null); api.setPageSize(p.id) }}
          >
            <ListItemIcon>{api.pageSize === p.id && <CheckIcon fontSize="small" />}</ListItemIcon>
            {p.label}
            {p.width && <span style={{ marginLeft: 8, opacity: 0.6, fontSize: 13 }}>{p.width}×{p.height}</span>}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
