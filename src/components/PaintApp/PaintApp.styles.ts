import styled, {css} from 'styled-components'
import IconButton from '@mui/material/IconButton'
import {Window} from '../Window/Window';
import { DOCK_HEIGHT, DOCK_HEIGHT_MOBILE } from '../../styles/theme';

export const PaintApp = styled(Window)<any>`
  ${({isOpen, $maximized}: any) => css`
    position: ${$maximized ? 'fixed' : 'absolute'};
    left: ${$maximized ? '0' : '16px'};
    top: ${$maximized ? '0' : '16px'};
    width: ${$maximized ? '100vw' : 'calc(100vw - 32px)'};
    height: ${$maximized ? '100vh' : `calc(100% - 16px - ${DOCK_HEIGHT}px)`};
    border-radius: ${$maximized ? '0' : '8px'};
    z-index: ${$maximized ? 1200 : 'auto'};
    overflow: hidden;
    display: ${isOpen ? 'grid' : 'none'};
    grid-template: 100% / 100%;

    /* Phones: fill the desktop area above the dock (fullscreen mode keeps its own rules). */
    @media (max-width: 767px) {
      ${$maximized ? '' : css`
        inset: 0 0 ${DOCK_HEIGHT_MOBILE}px 0;
        width: auto;
        height: auto;
        border-radius: 0;
      `}
    }
  `}
`

export const ClockWrapper = styled.div`
  padding: 22px 22px 8px 8px;
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
`;

export const WindowButtons = styled.div`
  position: absolute;
  top: -16px;
  right: 4px;
  display: flex;
  gap: 2px;
  z-index: 1;
`;

export const WindowButton = styled(IconButton)``;

export const Loading = styled.div`
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
`;

export const Layout = styled.div`
  display: flex;
  gap: 12px;
  width: 100%;
  height: 100%;
  min-height: 0;
`;

export const Toolbar = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 4px 6px;
  overflow-y: auto;
  flex-shrink: 0;
`;

export const Stage = styled.div<{ $fixedPage?: boolean }>`
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${({ $fixedPage }) => ($fixedPage ? '#9e9e9e' : '#ffffff')};
  > div {
    line-height: 0;
    box-shadow: ${({ $fixedPage }) => ($fixedPage ? '0 4px 16px rgba(0, 0, 0, 0.3)' : 'none')};
  }
  canvas {
    cursor: crosshair;
  }
`;

export const SwatchWrapper = styled.div`
  display: flex;
  flex-flow: wrap;
  gap: 4px;
  justify-content: flex-start;
  max-width: 56px;
  padding: 4px;
  background-color: #ffffff;
  border: 3px solid rgb(25, 118, 210);
  border-radius: 12px;
`;

export const Swatch = styled.div<{ $selected?: boolean }>`
  width: 19px;
  height: 19px;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0px 3px 5px -1px rgba(0,0,0,0.2), 0px 6px 10px 0px rgba(0,0,0,0.14), 0px 1px 18px 0px rgba(0,0,0,0.12);
  outline: ${({ $selected }) => ($selected ? '2px solid rgb(25, 118, 210)' : 'none')};
  outline-offset: 1px;
`;

export const SliderWrapper = styled.div`
  height: 130px;
  padding: 16px 0;
  flex-shrink: 0;
`;

export const ColorInput = styled.input`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
`;

export const EmojiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 44px);
  gap: 4px;
  padding: 4px 8px;
`;

export const EmojiButton = styled.button`
  font-size: 28px;
  line-height: 1;
  padding: 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  &:hover, &:focus-visible {
    background: rgba(25, 118, 210, 0.12);
  }
`;
