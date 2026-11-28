import * as S from './PaintApp.styles';
import HighlightOffTwoToneIcon from '@mui/icons-material/HighlightOffTwoTone';
import SaveTwoToneIcon from '@mui/icons-material/SaveTwoTone';
import { ReactPainter } from 'react-painter';
import { Fab } from '@mui/material';
import FormatColorFillIcon from '@mui/icons-material/FormatColorFill';

const swatchColors = [ '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#00FFFF', '#FF00FF', '#C0C0C0', '#808080', '#800000', '#808000', '#008000', '#800080', '#008080', '#000080' ]

// Downloads the drawing as a PNG.
const downloadBlob = (blob: Blob) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'desenho.png'
  link.click()
  URL.revokeObjectURL(url)
}

type PaintAppProps = {
  paintOpen: boolean;
  setPaintOpen: (open: boolean) => void;
};

export function PaintApp({ paintOpen, setPaintOpen }: PaintAppProps) {
  return (
    <S.PaintApp isOpen={paintOpen}>
      <S.ClockWrapper>
        <S.CloseButton aria-label="close" onClick={() => setPaintOpen(false)}>
          <HighlightOffTwoToneIcon />
        </S.CloseButton>
        {/* Rendered inline (not as a nested component) so the canvas survives re-renders. */}
        <ReactPainter
          width={1700}
          height={680}
          onSave={downloadBlob}
          render={({ triggerSave, canvas, setColor }) => (
            <S.Painter>
              <S.PainterWrapper>
                {canvas}
              </S.PainterWrapper>
              <S.PainterControls>
                <Fab color="primary" aria-label="escolher cor">
                  <S.ColorInput
                    type="color"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setColor(e.target.value)}
                  />
                  <FormatColorFillIcon fontSize="large" />
                </Fab>
                <Fab onClick={triggerSave} color="primary" aria-label="salvar desenho">
                  <SaveTwoToneIcon fontSize="large" />
                </Fab>
                <S.SwatchWrapper>
                  {swatchColors.map((color) => (
                    <S.Swatch
                      key={color}
                      style={{ background: color }}
                      onClick={() => setColor(color)}
                    />
                  ))}
                </S.SwatchWrapper>
              </S.PainterControls>
            </S.Painter>
          )}
        />
      </S.ClockWrapper>
    </S.PaintApp>
  )
}
