import { useEffect } from 'react'
import { IconButton, Tooltip } from '@mui/material'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import styled from 'styled-components'
import { jogos } from '../../data/perfil'
import { colors } from '../../styles/theme'
import { useFullscreen } from '../PaintApp/paint/fullscreen'
import { AppWindow } from '../AppWindow/AppWindow'

const Frame = styled.iframe`
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 0;
  background: ${colors.ink};
`

type JogosAppProps = { isOpen: boolean; onClose: () => void }

/** ArcadeMania running inside a window; the iframe only exists while the app is open. */
export function JogosApp({ isOpen, onClose }: JogosAppProps) {
  const fullscreen = useFullscreen()
  const { exit } = fullscreen
  // Leaving the app (close or opening another one) also leaves fullscreen, like Pintura.
  useEffect(() => {
    if (!isOpen) exit()
  }, [isOpen, exit])

  const label = fullscreen.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'
  const actions = (
    <>
      {fullscreen.supported && (
        <Tooltip title={label}>
          <IconButton size="small" aria-label={label} onClick={fullscreen.toggle} data-needs-mouse sx={{ color: colors.ink }}>
            {fullscreen.isFullscreen ? <FullscreenExitIcon fontSize="small" /> : <FullscreenIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title="Abrir em nova aba">
        <IconButton
          size="small"
          component="a"
          href={jogos.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Abrir em nova aba"
          sx={{ color: colors.ink }}
        >
          <OpenInNewIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </>
  )

  return (
    <AppWindow
      id="jogos"
      title="Jogos"
      filename="arcademania.app"
      isOpen={isOpen}
      onClose={onClose}
      width={1100}
      fill
      maximized={isOpen && fullscreen.isFullscreen}
      actions={actions}
    >
      <Frame title={jogos.titulo} src={jogos.url} allow="fullscreen; gamepad; autoplay" />
    </AppWindow>
  )
}
