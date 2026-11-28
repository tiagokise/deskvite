import HighlightOffTwoToneIcon from '@mui/icons-material/HighlightOffTwoTone';
import { useState } from 'react';
import { Rnd } from 'react-rnd';
import * as S from './SiteTk.styles';

type SiteTkProps = {
  siteOpen: boolean;
  setSiteOpen: (open: boolean) => void;
};

export default function SiteTk({ siteOpen, setSiteOpen }: SiteTkProps) {
  const [size, setSize] = useState<{ width: number | string; height: number | string }>({ width: '100%', height: '85%' });
  const [position, setPosition] = useState({ x: 0, y: 0 });

  return (
    <Rnd
      size={size}
      position={position}
      onDragStop={(_e, d) => setPosition({ x: d.x, y: d.y })}
      onResize={(_e, _direction, ref, _delta, newPosition) => {
        setSize({ width: ref.offsetWidth, height: ref.offsetHeight });
        setPosition(newPosition);
      }}
      bounds="body"
      style={{ zIndex: 99, pointerEvents: siteOpen ? 'auto' : 'none' }}
    >
      <S.SiteTk isOpen={siteOpen}>
        <S.ClockWrapper>
          <S.CloseButton aria-label="close" onClick={() => setSiteOpen(false)}>
            <HighlightOffTwoToneIcon />
          </S.CloseButton>
          {siteOpen && (
            <iframe title="Site Tiago K" src="https://tiagok-dev.netlify.app/" width="100%" height="100%" style={{ border: 0 }} />
          )}
        </S.ClockWrapper>
      </S.SiteTk>
    </Rnd>
  );
}
