import styled from 'styled-components'
import IconButton from '@mui/material/IconButton'

/** Dock height on top of the desktop area (fixed, overlays the bottom). */
export const DOCK_HEIGHT = 92

export const Window = styled.section<{ $width: number }>`
  position: absolute;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  width: min(${({ $width }) => $width}px, calc(100vw - 32px));
  /* Stop above the dock, which overlays the bottom of the desktop. */
  max-height: calc(100% - 16px - ${DOCK_HEIGHT}px - 8px);
  display: flex;
  flex-direction: column;
  background-color: #ccc;
  border: 3px solid #00000020;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  z-index: 50;
  outline: none;
  font-family: 'Roboto', 'Helvetica', 'Arial', sans-serif;

  @media (max-width: 767px) {
    inset: 0 0 ${DOCK_HEIGHT}px 0;
    transform: none;
    width: auto;
    max-height: none;
    border-radius: 0;
    border: none;
  }
`

export const TitleBar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px 4px 16px;
  border-bottom: 1px solid #00000020;
  flex-shrink: 0;
`

export const Title = styled.h2`
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
`

export const CloseButton = styled(IconButton)``

export const Content = styled.div`
  overflow: auto;
  padding: 16px;
  min-height: 0;
`
