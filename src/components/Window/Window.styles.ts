import styled, {css} from 'styled-components';
import IconButton from '@mui/material/IconButton';
import { colors, hardShadow } from '../../styles/theme';

/** Legacy window frame (Relógio, Pintura, Fundos) in the "mesa de estúdio" style. */
export const Window = styled.div<{ $isOpen: boolean }>`
    ${({ $isOpen }) => css`
        width: auto;
        height: auto;
        background-color: ${colors.white};
        color: ${colors.ink};
        border-radius: 8px;
        border: 2px solid ${colors.ink};
        box-shadow: ${hardShadow(6)};
        padding: 16px;
        display: ${$isOpen ? 'flex' : 'none'};
        flex-direction: column;
        gap: 12px;
        align-items: center;
        justify-content: center;
    `}
`;

export const CloseButton = styled(IconButton)`
    position: absolute;
    top: 0;
    right: 0;
    z-index: 1;
`;
