import { useEffect, useRef, useState } from 'react'
import { Button, Chip } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import CodeIcon from '@mui/icons-material/Code'
import { perfil, projetos as todosProjetos, type Projeto } from '../../data/perfil'
import { AppWindow } from '../AppWindow/AppWindow'
import { ContactLinks } from '../Contact/ContactLinks'
import { ExemploBadge } from '../ExemploBadge/ExemploBadge'
import * as S from './ProjetosApp.styles'

type ProjetosAppProps = {
  isOpen: boolean
  onClose: () => void
  /** Defaults to the data file; overridable for tests. */
  projetos?: Projeto[]
}

const external = { target: '_blank', rel: 'noopener noreferrer' }

export function ProjetosApp({ isOpen, onClose, projetos = todosProjetos }: ProjetosAppProps) {
  const [projetoAberto, setProjetoAberto] = useState<string | null>(null)
  // Closing (or opening another app) always brings the user back to the grid.
  useEffect(() => {
    if (!isOpen) setProjetoAberto(null)
  }, [isOpen])

  const aberto = projetos.find((p) => p.id === projetoAberto)

  // Opening a project moves focus to "Voltar" so keyboard and screen-reader users land on the new view.
  const voltarRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (projetoAberto) voltarRef.current?.focus()
  }, [projetoAberto])

  return (
    <AppWindow id="projetos" title={aberto ? aberto.titulo : 'Projetos'} filename={aberto ? `projetos/${aberto.id}` : 'projetos/'} isOpen={isOpen} onClose={onClose} width={960} viewKey={aberto ? aberto.id : 'grade'}>
      {aberto ? (
        <S.Detail>
          <S.Row>
            <Button ref={voltarRef} startIcon={<ArrowBackIcon />} onClick={() => setProjetoAberto(null)}>
              Voltar
            </Button>
          </S.Row>
          <S.DetailImage src={aberto.imagem} alt={aberto.titulo} />
          <S.DetailTitle>
            {aberto.titulo}
            <ExemploBadge exemplo={aberto.exemplo} />
          </S.DetailTitle>
          <S.Text>{aberto.problema}</S.Text>
          {aberto.destaques.length > 0 && (
            <>
              <S.SectionTitle>Destaques</S.SectionTitle>
              <ul style={{ margin: 0, paddingLeft: 20, overflowWrap: 'anywhere', lineHeight: 1.6 }}>
                {aberto.destaques.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </>
          )}
          {aberto.tecnologias.length > 0 && (
            <>
              <S.SectionTitle>Tecnologias</S.SectionTitle>
              <S.Row>
                {aberto.tecnologias.map((t) => (
                  <Chip key={t} label={t} size="small" />
                ))}
              </S.Row>
            </>
          )}
          {(aberto.links.online || aberto.links.codigo) && (
            <S.Row>
              {aberto.links.online && (
                <Button variant="contained" startIcon={<OpenInNewIcon />} href={aberto.links.online} {...external} data-hand-link>
                  Ver online
                </Button>
              )}
              {aberto.links.codigo && (
                <Button variant="outlined" startIcon={<CodeIcon />} href={aberto.links.codigo} {...external}>
                  Código
                </Button>
              )}
            </S.Row>
          )}
          <S.SectionTitle>Gostou? Fale comigo</S.SectionTitle>
          <ContactLinks contatos={perfil.contatos} />
        </S.Detail>
      ) : (
        <S.Grid>
          {projetos.map((p) => (
            <S.Card key={p.id} data-testid="projeto-card" onClick={() => setProjetoAberto(p.id)}>
              <S.Image src={p.imagem} alt={p.titulo} loading="lazy" />
              <S.CardBody>
                <S.CardTitle>{p.titulo}</S.CardTitle>
                <S.Text>{p.resumo}</S.Text>
                <S.Row>
                  <ExemploBadge exemplo={p.exemplo} />
                </S.Row>
              </S.CardBody>
            </S.Card>
          ))}
        </S.Grid>
      )}
    </AppWindow>
  )
}
