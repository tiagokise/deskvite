import CheckIcon from '@mui/icons-material/Check'
import { AppWindow } from '../AppWindow/AppWindow'
import { galleryImages } from '../Gallery/Gallery'
import * as S from './GalleryApp.styles'

type GalleryAppProps = {
  bgPreferencesOpen: boolean
  setBgPreferencesOpen: (open: boolean) => void
  /** Current wallpaper URL; null = the default paper background. */
  background: string | null
  setBackground: (src: string | null) => void
}

/** Wallpaper picker: the default paper plus a few photos. */
export default function GalleryApp({ bgPreferencesOpen, setBgPreferencesOpen, background, setBackground }: GalleryAppProps) {
  return (
    <AppWindow id="gallery" title="Fundos" filename="fundos/" width={820} isOpen={bgPreferencesOpen} onClose={() => setBgPreferencesOpen(false)}>
      <S.Intro>Escolha o fundo da mesa.</S.Intro>
      <S.Grid>
        <S.Option type="button" aria-pressed={background === null} aria-label="Papel (padrão)" onClick={() => setBackground(null)}>
          <S.Paper aria-hidden="true" />
          <S.Caption>Papel (padrão)</S.Caption>
          {background === null && <S.Check aria-hidden="true"><CheckIcon fontSize="inherit" /></S.Check>}
        </S.Option>
        {galleryImages.map((img, i) => (
          <S.Option
            key={img.id}
            type="button"
            aria-pressed={background === img.full}
            aria-label={`Foto ${i + 1}`}
            onClick={() => setBackground(img.full)}
          >
            <img src={img.thumb} alt="" loading="lazy" />
            <S.Caption>Foto {i + 1}</S.Caption>
            {background === img.full && <S.Check aria-hidden="true"><CheckIcon fontSize="inherit" /></S.Check>}
          </S.Option>
        ))}
      </S.Grid>
    </AppWindow>
  )
}
