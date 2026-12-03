import Clock from 'react-clock'
import 'react-clock/dist/Clock.css'
import { useEffect, useState } from 'react'
import { AppWindow } from '../AppWindow/AppWindow'
import * as S from './ClockApp.styles'

type ClockAppProps = {
  clockOpen: boolean
  setClockOpen: (open: boolean) => void
}

const time = (d: Date) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const date = (d: Date) => d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

/** Analog + digital clock in the standard window. */
export function ClockApp({ clockOpen, setClockOpen }: ClockAppProps) {
  const [value, setValue] = useState(() => new Date())

  useEffect(() => {
    if (!clockOpen) return
    setValue(new Date())
    const interval = setInterval(() => setValue(new Date()), 1000)
    return () => clearInterval(interval)
  }, [clockOpen])

  return (
    <AppWindow id="clock" title="Relógio" filename="relogio.app" width={320} isOpen={clockOpen} onClose={() => setClockOpen(false)}>
      <S.Face>
        <Clock value={value} size={190} renderNumbers={false} />
        <S.Time>{time(value)}</S.Time>
        <S.DateLine>{date(value)}</S.DateLine>
      </S.Face>
    </AppWindow>
  )
}
