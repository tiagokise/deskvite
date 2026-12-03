import styled from 'styled-components';
import { colors, paperBackground } from './theme';

export const Home = styled.div`
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100vh;
    height: 100dvh;
    color: ${colors.ink};
`;

/** Paper with a dot grid by default; a wallpaper picked in "Fundos" replaces it. */
export const Desktop = styled.div<{ $background: string | null }>`
    ${paperBackground}
    ${({ $background }) => $background ? `
    background-image: url(${$background});
    background-size: cover;
    background-repeat: no-repeat;
    background-position: center;
    ` : ''}
    position: relative;
    /* Rnd resize handles stick out a few px; don't let them scroll the page sideways. */
    overflow: hidden;
    width: 100vw;
    flex: 1;
    min-height: 0;
`;
