import styled from 'styled-components';

export const AppMenu = styled.div`
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  background-color: #00000020;
  padding: 12px 12px 24px 12px;
  border-radius: 12px 12px 0 0;
  display: flex;
  gap: 12px;
  z-index: 100;

  /* Phones: full-width strip that scrolls sideways if the icons don't fit. */
  @media (max-width: 767px) {
    left: 0;
    right: 0;
    transform: none;
    max-width: 100vw;
    overflow-x: auto;
    border-radius: 0;
    gap: 8px;
    padding: 12px 12px 24px 12px;
    justify-content: safe center;
    > * { flex-shrink: 0; }
  }
`;
