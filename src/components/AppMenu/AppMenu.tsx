import type { ReactNode } from 'react';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import BrushOutlinedIcon from '@mui/icons-material/BrushOutlined';
import TextFieldsOutlinedIcon from '@mui/icons-material/TextFieldsOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import WallpaperOutlinedIcon from '@mui/icons-material/WallpaperOutlined';
import { colors } from '../../styles/theme';
import type { AppId } from '../../containers/Home/apps';
import * as S from './AppMenu.styles';

type AppMenuProps = {
  openApp: AppId | null;
  toggle: (id: AppId) => void;
};

const DOCK: { id: AppId; label: string; color: string; icon: ReactNode }[] = [
  { id: 'sobre', label: 'Sobre mim', color: colors.accent, icon: <PersonOutlineIcon /> },
  { id: 'projetos', label: 'Projetos', color: colors.yellow, icon: <WorkOutlineIcon /> },
  { id: 'jogos', label: 'Jogos', color: colors.mint, icon: <SportsEsportsOutlinedIcon /> },
  { id: 'paint', label: 'Pintura', color: colors.lilac, icon: <BrushOutlinedIcon /> },
  { id: 'texto', label: 'Texto', color: colors.sky, icon: <TextFieldsOutlinedIcon /> },
  { id: 'clock', label: 'Relógio', color: colors.white, icon: <AccessTimeIcon /> },
  { id: 'gallery', label: 'Fundos', color: colors.white, icon: <WallpaperOutlinedIcon /> },
];

/** Dock: one colored tile per app, with its name underneath. */
export function AppMenu({ openApp, toggle }: AppMenuProps) {
  return (
    <S.AppMenu aria-label="Dock">
      {DOCK.map((app) => (
        <S.Item
          key={app.id}
          type="button"
          aria-label={app.label}
          aria-pressed={openApp === app.id}
          $active={openApp === app.id}
          onClick={() => toggle(app.id)}
        >
          <S.Tile $color={app.color}>{app.icon}</S.Tile>
          <S.Label>{app.label}</S.Label>
        </S.Item>
      ))}
    </S.AppMenu>
  );
}
