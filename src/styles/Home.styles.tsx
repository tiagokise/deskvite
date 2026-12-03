import styled from 'styled-components';

export const Home = styled.div`
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100vh;
    height: 100dvh;
`;

export const Desktop = styled.div<any>`
    background-image: url(${({ background }: any) => background });
    background-repeat: no-repeat;
    background-size: cover;
    background-position: center;
    position: relative;
    /* Rnd resize handles stick out a few px; don't let them scroll the page sideways. */
    overflow: hidden;
    width: 100vw;
    flex: 1;
    min-height: 0;
`;
