import { useState } from 'react'
import { Button, Chip } from '@mui/material'
import BusinessCenterTwoToneIcon from '@mui/icons-material/BusinessCenterTwoTone'
import DownloadIcon from '@mui/icons-material/Download'
import ChatIcon from '@mui/icons-material/Chat'
import { perfil } from '../../data/perfil'
import { AppWindow } from '../AppWindow/AppWindow'
import { ContactMenu } from '../Contact/ContactMenu'
import { ExemploBadge } from '../ExemploBadge/ExemploBadge'
import * as S from './SobreApp.styles'

type SobreAppProps = {
  isOpen: boolean
  onClose: () => void
  onVerProjetos: () => void
}

export function SobreApp({ isOpen, onClose, onVerProjetos }: SobreAppProps) {
  const [contactAnchor, setContactAnchor] = useState<HTMLElement | null>(null)
  const meta = [perfil.localizacao, perfil.disponibilidade].filter(Boolean).join(' · ')

  return (
    <AppWindow id="sobre" title="Sobre mim" filename="sobre-mim.txt" isOpen={isOpen} onClose={onClose} width={720}>
      <S.Layout>
        <S.Photo src={perfil.foto} alt={perfil.nome} />
        <S.Info>
          <S.Name>{perfil.nome}</S.Name>
          <S.Role>{perfil.cargo}</S.Role>
          {meta && <S.Meta>{meta}</S.Meta>}
          <S.Summary>{perfil.resumo}</S.Summary>
          <S.Chips>
            {perfil.tecnologias.map((t) => (
              <Chip key={t} label={t} size="small" />
            ))}
            <ExemploBadge exemplo={perfil.exemplo} />
          </S.Chips>
          <S.Actions>
            <Button variant="contained" startIcon={<BusinessCenterTwoToneIcon />} onClick={onVerProjetos}>
              Ver projetos
            </Button>
            <Button variant="outlined" color="primary" startIcon={<DownloadIcon />} href={perfil.curriculo} download>
              Baixar currículo
            </Button>
            <Button variant="contained" color="secondary" startIcon={<ChatIcon />} onClick={(e) => setContactAnchor(e.currentTarget)}>
              Entrar em contato
            </Button>
          </S.Actions>
        </S.Info>
      </S.Layout>
      <ContactMenu contatos={perfil.contatos} anchorEl={contactAnchor} onClose={() => setContactAnchor(null)} />
    </AppWindow>
  )
}
