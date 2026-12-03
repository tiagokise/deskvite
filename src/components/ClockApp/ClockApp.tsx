import Clock from 'react-clock';
import 'react-clock/dist/Clock.css';
import { useEffect, useState } from 'react';
import * as S from './ClockApp.styles';
import HighlightOffTwoToneIcon from '@mui/icons-material/HighlightOffTwoTone';
import { Rnd } from 'react-rnd';
import { useMediaQuery } from '@mui/material';

const CLOCK_SIZE = 204;

const centeredPosition = () => ({ x: window.innerWidth / 2 - CLOCK_SIZE / 2, y: 20 });

type ClockAppProps = {
  clockOpen: boolean;
  setClockOpen: (open: boolean) => void;
};

export function ClockApp({ clockOpen, setClockOpen }: ClockAppProps) {
  const [position, setPosition] = useState(centeredPosition);
  const [value, setValue] = useState(new Date());
  // On phones the clock stays centered: dragging fights with page scrolling.
  const isPhone = useMediaQuery('(max-width:767px)');

  useEffect(() => {
    if (!clockOpen) return;
    const interval = setInterval(() => setValue(new Date()), 1000);
    return () => clearInterval(interval);
  }, [clockOpen]);

  // Re-center every time the clock is opened.
  useEffect(() => {
    if (clockOpen) setPosition(centeredPosition());
  }, [clockOpen, isPhone]);

  return (
    <Rnd
      size={{ width: CLOCK_SIZE, height: CLOCK_SIZE }}
      position={position}
      onDragStop={(_e, d) => setPosition({ x: d.x, y: d.y })}
      enableResizing={false}
      disableDragging={isPhone}
      bounds="parent"
      style={{ zIndex: 99, pointerEvents: clockOpen ? 'auto' : 'none' }}
    >
      <S.ClockApp isOpen={clockOpen}>
        <S.ClockWrapper>
          <S.CloseButton aria-label="close" onClick={() => setClockOpen(false)}>
            <HighlightOffTwoToneIcon />
          </S.CloseButton>
          <Clock value={value} />
        </S.ClockWrapper>
      </S.ClockApp>
    </Rnd>
  );
}
