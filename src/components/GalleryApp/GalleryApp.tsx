import * as S from './GalleryApp.styles';
import HighlightOffTwoToneIcon from '@mui/icons-material/HighlightOffTwoTone';
import { Gallery } from '../Gallery/Gallery';

type GalleryAppProps = {
  bgPreferencesOpen: boolean;
  setBgPreferencesOpen: (open: boolean) => void;
  setBackground: (src: string) => void;
};

export default function GalleryApp({ bgPreferencesOpen, setBgPreferencesOpen, setBackground }: GalleryAppProps) {
  return (
    <S.BackgroundPreferences isOpen={bgPreferencesOpen}>
      <S.ClockWrapper>
        <S.CloseButton aria-label="close" onClick={() => setBgPreferencesOpen(false)}>
          <HighlightOffTwoToneIcon />
        </S.CloseButton>
        <Gallery onSelect={setBackground} />
      </S.ClockWrapper>
    </S.BackgroundPreferences>
  );
}
