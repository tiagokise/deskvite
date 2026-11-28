import type { ReactNode } from 'react';
import * as S from './Window.styles';

type WindowProps = {
  isOpen: boolean;
  children?: ReactNode;
  className?: string;
};

export function Window({ isOpen, children, ...props }: WindowProps) {
  return (
    <S.Window $isOpen={isOpen} {...props}>
      {children}
    </S.Window>
  );
}
