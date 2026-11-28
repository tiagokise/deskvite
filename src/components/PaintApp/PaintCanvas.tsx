import { useRef } from 'react'
import { useFabricCanvas } from './paint/useFabricCanvas'
import { PaintToolbar } from './PaintToolbar'
import { InsertTools } from './InsertTools'
import { PageSizeMenu } from './PageSizeMenu'
import * as S from './PaintApp.styles'

const swatchColors = [ '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#00FFFF', '#FF00FF', '#C0C0C0', '#808080', '#800000', '#808000', '#008000', '#800080', '#008080', '#000080' ]

type PaintCanvasProps = { active: boolean }

/** Fabric-based editor. Loaded lazily so Fabric stays out of the initial bundle. */
export default function PaintCanvas({ active }: PaintCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const api = useFabricCanvas(stageRef, active)

  return (
    <S.Layout>
      <PaintToolbar api={api} swatchColors={swatchColors} extra={<><InsertTools api={api} /><PageSizeMenu api={api} /></>} />
      <S.Stage ref={stageRef} $fixedPage={api.pageSize !== 'fit'} />
    </S.Layout>
  )
}
