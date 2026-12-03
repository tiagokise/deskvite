import styled from 'styled-components';
import { MOBILE, colors, fonts, hardShadow } from '../../styles/theme';

export const AppMenu = styled.nav`
  position: fixed;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 6px;
  padding: 8px 10px;
  background: ${colors.white};
  border: 2px solid ${colors.ink};
  border-radius: 14px;
  box-shadow: ${hardShadow(4)};
  z-index: 100;

  /* Phones: flush strip at the bottom that scrolls sideways if it doesn't fit. */
  ${MOBILE} {
    bottom: 0;
    left: 0;
    right: 0;
    transform: none;
    max-width: 100vw;
    overflow-x: auto;
    border-width: 2px 0 0;
    border-radius: 0;
    box-shadow: none;
    justify-content: safe center;
    gap: 2px;
    padding: 8px 6px 10px;
  }
`;

export const Item = styled.button<{ $active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 56px;
  padding: 2px 4px;
  border: none;
  background: none;
  cursor: pointer;
  color: ${colors.ink};
  font: inherit;
  flex-shrink: 0;
  border-radius: 8px;

  &:focus-visible {
    outline: 2px solid ${colors.accent};
    outline-offset: 2px;
  }

  > span:first-child {
    transform: translateY(${({ $active }) => ($active ? '-3px' : '0')});
    box-shadow: ${({ $active }) => ($active ? hardShadow(3) : 'none')};
  }

  @media (prefers-reduced-motion: no-preference) {
    > span:first-child {
      transition: transform 120ms ease-out, box-shadow 120ms ease-out;
    }
    &:hover > span:first-child {
      transform: translateY(-3px);
      box-shadow: ${hardShadow(3)};
    }
  }
`;

export const Tile = styled.span<{ $color: string }>`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: ${({ $color }) => $color};
  border: 2px solid ${colors.ink};
`;

export const Label = styled.span`
  font-family: ${fonts.mono};
  font-size: 11px;
  line-height: 1.2;
  white-space: nowrap;
`;
