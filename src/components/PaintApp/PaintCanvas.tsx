import { useRef } from 'react'
import { useFabricCanvas } from './paint/useFabricCanvas'
import { PaintToolbar } from './PaintToolbar'
import * as S from './PaintApp.styles'

/** Fabric-based editor. Loaded lazily so Fabric stays out of the initial bundle. */
export default function PaintCanvas({ active }: { active: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const api = useFabricCanvas(stageRef, active)

  return (
    <S.Layout>
      <PaintToolbar api={api} />
      <S.Stage ref={stageRef} $fixedPage={api.pageSize !== 'fit'} />
    </S.Layout>
  )
}
