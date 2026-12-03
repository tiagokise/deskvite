import styled from 'styled-components'
import IconButton from '@mui/material/IconButton'
import {Window} from '../Window/Window';
import { DOCK_HEIGHT, DOCK_HEIGHT_MOBILE } from '../../styles/theme';

export const BackgroundPreferences = styled(Window)<any>`
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 50;

  @media (max-width: 767px) {
    inset: 0 0 ${DOCK_HEIGHT_MOBILE}px 0;
    border-radius: 0;
    justify-content: flex-start;
  }
`

export const ClockWrapper = styled.div`
  padding: 8px;
  position: relative;
  width: 100%;
  overflow: auto;
  max-height: calc(100vh - 160px - ${DOCK_HEIGHT}px);

  @media (max-width: 767px) {
    max-height: 100%;
  }
  >time{
    >div{
      background-color: azure !important; 
    }
  }
`;

export const CloseButton = styled(IconButton)`
  position: absolute !important;
  top: -14px;
  right: -14px;
`;