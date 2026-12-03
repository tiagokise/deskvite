import type { ReactNode } from 'react';
import InfoTwoToneIcon from '@mui/icons-material/InfoTwoTone';
import AccessTimeTwoToneIcon from '@mui/icons-material/AccessTimeTwoTone';
import ColorLensTwoToneIcon from '@mui/icons-material/ColorLensTwoTone';
import WallpaperTwoToneIcon from '@mui/icons-material/WallpaperTwoTone';
import BusinessCenterTwoToneIcon from '@mui/icons-material/BusinessCenterTwoTone';
import * as S from './AppMenu.styles';
import Fab from '@mui/material/Fab';
import { Tooltip } from '@mui/material';
import type { AppId } from '../../containers/Home/apps';

type AppMenuProps = {
  openApp: AppId | null;
  toggle: (id: AppId) => void;
};

const DOCK: { id: AppId; label: string; icon: ReactNode }[] = [
  { id: 'sobre', label: 'Sobre mim', icon: <InfoTwoToneIcon fontSize="large" /> },
  { id: 'projetos', label: 'Projetos', icon: <BusinessCenterTwoToneIcon fontSize="large" /> },
  { id: 'clock', label: 'Relógio', icon: <AccessTimeTwoToneIcon fontSize="large" /> },
  { id: 'paint', label: 'Pintura', icon: <ColorLensTwoToneIcon fontSize="large" /> },
  { id: 'gallery', label: 'Galeria / papel de parede', icon: <WallpaperTwoToneIcon fontSize="large" /> },
];

export function AppMenu({ openApp, toggle }: AppMenuProps) {
  return (
    <S.AppMenu>
      {DOCK.map((app) => (
        <Tooltip key={app.id} title={app.label}>
          <Fab
            color={openApp === app.id ? 'secondary' : 'primary'}
            aria-label={app.label}
            aria-pressed={openApp === app.id}
            onClick={() => toggle(app.id)}
          >
            {app.icon}
          </Fab>
        </Tooltip>
      ))}
    </S.AppMenu>
  );
}
