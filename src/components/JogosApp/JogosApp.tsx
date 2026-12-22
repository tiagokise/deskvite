import { useEffect, useRef, useState } from 'react'
import { IconButton, Tooltip } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import styled from 'styled-components'
import { jogos } from '../../data/perfil'
import { colors } from '../../styles/theme'
import { useFullscreen } from '../PaintApp/paint/fullscreen'
import { AppWindow } from '../AppWindow/AppWindow'
import { Card, CardBody, CardTitle, Grid, Image, Text } from '../ProjetosApp/ProjetosApp.styles'

const Frame = styled.iframe`
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 0;
  background: ${colors.ink};
`

type JogosAppProps = { isOpen: boolean; onClose: () => void }

/** Game picker; the chosen game runs in an iframe that only exists while it is being played. */
export function JogosApp({ isOpen, onClose }: JogosAppProps) {
  const [jogoAberto, setJogoAberto] = useState<string | null>(null)
  // Closing (or opening another app) always brings the user back to the list.
  useEffect(() => {
    if (!isOpen) setJogoAberto(null)
  }, [isOpen])

  const jogo = isOpen ? jogos.find((j) => j.id === jogoAberto) : undefined
  const jogando = !!jogo

  // Starting a game moves focus to the back button, since the card that was clicked is gone.
  const voltarRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (jogando) voltarRef.current?.focus()
  }, [jogando])

  const fullscreen = useFullscreen()
  const { exit } = fullscreen
  // Leaving the game (back, close or opening another app) also leaves fullscreen, like Pintura.
  useEffect(() => {
    if (!jogando) exit()
  }, [jogando, exit])

  const label = fullscreen.isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'
  const actions = jogo && (
    <>
      <Tooltip title="Voltar aos jogos">
        <IconButton ref={voltarRef} size="small" aria-label="Voltar aos jogos" onClick={() => setJogoAberto(null)} sx={{ color: colors.ink }}>
          <ArrowBackIcon fontSize="small" />
        </IconButton>
      </Tooltip>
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
          href={jogo.links.online}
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
      title={jogo ? jogo.titulo : 'Jogos'}
      filename={jogo ? `jogos/${jogo.id}` : 'jogos/'}
      isOpen={isOpen}
      onClose={onClose}
      width={jogo ? 1100 : 720}
      fill={jogando}
      maximized={jogando && fullscreen.isFullscreen}
      actions={actions}
      viewKey={jogo ? jogo.id : 'lista'}
    >
      {jogo ? (
        // Both games can be played with the hand, so the camera is delegated to them.
        <Frame title={jogo.titulo} src={jogo.links.online} allow="camera; fullscreen; gamepad; autoplay" />
      ) : (
        <Grid>
          {jogos.map((j) => (
            <Card key={j.id} type="button" data-testid="jogo-card" onClick={() => setJogoAberto(j.id)}>
              <Image src={j.imagem} alt="" loading="lazy" />
              <CardBody>
                <CardTitle>{j.titulo}</CardTitle>
                <Text>{j.resumo}</Text>
              </CardBody>
            </Card>
          ))}
        </Grid>
      )}
    </AppWindow>
  )
}
