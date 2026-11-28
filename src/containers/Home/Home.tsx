import { useCallback, useState } from "react"
import {AppMenu} from "../../components/AppMenu/AppMenu"
import {ClockApp} from "../../components/ClockApp/ClockApp"
import {MenuBar} from "../../components/MenuBar/MenuBar"
import {PaintApp} from "../../components/PaintApp/PaintApp";
import * as S from '../../styles/Home.styles'
import bg from '../../assets/8038877_25101.jpg';

import SiteTk from "../../components/SiteTk/SiteTk"
import GalleryApp from "../../components/GalleryApp/GalleryApp";

type AppId = 'clock' | 'paint' | 'gallery' | 'site'

export default function Home() {
  // Only one app is open at a time.
  const [openApp, setOpenApp] = useState<AppId | null>(null)
  const [background, setBackground] = useState<string>(bg)

  // Builds a boolean setter for one app, so components keep the `setXOpen(bool)` API.
  const setterFor = useCallback(
    (id: AppId) => (open: boolean) =>
      setOpenApp((current) => (open ? id : current === id ? null : current)),
    []
  )

  const clockOpen = openApp === 'clock'
  const paintOpen = openApp === 'paint'
  const bgPreferencesOpen = openApp === 'gallery'
  const siteOpen = openApp === 'site'
  const setClockOpen = setterFor('clock')
  const setPaintOpen = setterFor('paint')
  const setBgPreferencesOpen = setterFor('gallery')
  const setSiteOpen = setterFor('site')

  return (
    <S.Home>
      <MenuBar clockOpen={clockOpen} setClockOpen={setClockOpen}/>
      <S.Desktop background={background}>
        <GalleryApp bgPreferencesOpen={bgPreferencesOpen} setBgPreferencesOpen={setBgPreferencesOpen} setBackground={setBackground}/>
        <SiteTk siteOpen={siteOpen} setSiteOpen={setSiteOpen} />
        <ClockApp clockOpen={clockOpen} setClockOpen={setClockOpen}/>
        <PaintApp paintOpen={paintOpen} setPaintOpen={setPaintOpen}/>
      </S.Desktop>
      <AppMenu
        clockOpen={clockOpen} setClockOpen={setClockOpen}
        paintOpen={paintOpen} setPaintOpen={setPaintOpen}
        bgPreferencesOpen={bgPreferencesOpen} setBgPreferencesOpen={setBgPreferencesOpen}
        siteOpen={siteOpen} setSiteOpen={setSiteOpen}
      />
    </S.Home>
  )
}
