import { useCallback, useState } from 'react'
import { Snackbar } from '@mui/material'
import { copyEmail } from './contact'

/** Copy-e-mail action plus the "E-mail copiado!" snackbar to render next to it. */
export function useCopyEmail(email: string) {
  const [copied, setCopied] = useState(false)
  const copy = useCallback(async () => {
    if ((await copyEmail(email)) === 'copied') setCopied(true)
  }, [email])
  const snackbar = (
    <Snackbar
      open={copied}
      autoHideDuration={2500}
      onClose={() => setCopied(false)}
      message="E-mail copiado!"
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    />
  )
  return { copy, snackbar }
}
