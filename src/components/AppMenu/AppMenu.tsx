import InfoTwoToneIcon from '@mui/icons-material/InfoTwoTone';
import AccessTimeTwoToneIcon from '@mui/icons-material/AccessTimeTwoTone';
import ColorLensTwoToneIcon from '@mui/icons-material/ColorLensTwoTone';
import WallpaperTwoToneIcon from '@mui/icons-material/WallpaperTwoTone';
import BusinessCenterTwoToneIcon from '@mui/icons-material/BusinessCenterTwoTone';
import * as S from './AppMenu.styles';
import Fab from '@mui/material/Fab';
import { Tooltip } from '@mui/material';

type AppMenuProps = {
  clockOpen: boolean;
  setClockOpen: (open: boolean) => void;
  paintOpen: boolean;
  setPaintOpen: (open: boolean) => void;
  bgPreferencesOpen: boolean;
  setBgPreferencesOpen: (open: boolean) => void;
  siteOpen: boolean;
  setSiteOpen: (open: boolean) => void;
};

export function AppMenu({clockOpen, setClockOpen, paintOpen, setPaintOpen, bgPreferencesOpen, setBgPreferencesOpen, siteOpen, setSiteOpen}: AppMenuProps){

  return(
    <S.AppMenu>
      <Tooltip title="Informações">
        <Fab color="primary" aria-label="informações" onClick={() => setSiteOpen(!siteOpen)}>
          <InfoTwoToneIcon fontSize="large" />
        </Fab>
      </Tooltip>
      <Tooltip title="Relógio">
        <Fab color="primary" aria-label="relógio" onClick={() => setClockOpen(!clockOpen)}>
          <AccessTimeTwoToneIcon fontSize="large" />
        </Fab>
      </Tooltip>
      {/* TODO: app de trabalhos ainda não implementado */}
      <Tooltip title="Trabalhos (em breve)">
        <span>
          <Fab color="primary" aria-label="trabalhos" disabled>
            <BusinessCenterTwoToneIcon fontSize="large" />
          </Fab>
        </span>
      </Tooltip>
      <Tooltip title="Pintura">
        <Fab color="primary" aria-label="pintura" onClick={() => setPaintOpen(!paintOpen)}>
          <ColorLensTwoToneIcon fontSize="large" />
        </Fab>
      </Tooltip>
      <Tooltip title="Galeria / papel de parede">
        <Fab color="primary" aria-label="galeria" onClick={() => setBgPreferencesOpen(!bgPreferencesOpen)}>
          <WallpaperTwoToneIcon fontSize="large" />
        </Fab>
      </Tooltip>
    </S.AppMenu>
  )
}
