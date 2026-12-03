import { Chip } from '@mui/material'

/** Small "exemplo" tag on placeholder content; renders nothing for real content. */
export function ExemploBadge({ exemplo }: { exemplo: boolean }) {
  if (!exemplo) return null
  return <Chip label="exemplo" size="small" color="warning" variant="outlined" sx={{ height: 20, fontSize: 11 }} />
}
