import { useCallback, useState } from "react"
import {AppMenu} from "../../components/AppMenu/AppMenu"
import {ClockApp} from "../../components/ClockApp/ClockApp"
import {MenuBar} from "../../components/MenuBar/MenuBar"
import {PaintApp} from "../../components/PaintApp/PaintApp";
import GalleryApp from "../../components/GalleryApp/GalleryApp";
import { SobreApp } from "../../components/SobreApp/SobreApp";
import { ProjetosApp } from "../../components/ProjetosApp/ProjetosApp";
import { TextoApp } from "../../components/TextoApp/TextoApp";
import { JogosApp } from "../../components/JogosApp/JogosApp";
import { DesktopIcons } from "../../components/DesktopIcons/DesktopIcons";
import { PostIt } from "../../components/PostIt/PostIt";
import { ExemploBanner } from "../../components/ExemploBanner/ExemploBanner";
import { HandControl, isHandControlSupported } from "../../components/HandControl/HandControl";
import { perfil, projetos, site } from "../../data/perfil";
import { listExemplos } from "../../data/exemplo";
import * as S from '../../styles/Home.styles'
import type { AppId } from "./apps";

const showExemploBanner = import.meta.env.PROD && listExemplos(perfil, projetos, site).length > 0

export default function Home() {
  // Only one app is open at a time; "Sobre mim" greets every visitor.
  const [openApp, setOpenApp] = useState<AppId | null>('sobre')
  const [handHelpOpen, setHandHelpOpen] = useState(false)
  const [background, setBackground] = useState<string | null>(null)

  // Builds a boolean setter for one app, so components keep the `setXOpen(bool)` API.
  const setterFor = useCallback(
    (id: AppId) => (open: boolean) =>
      setOpenApp((current) => (open ? id : current === id ? null : current)),
    []
  )
  const toggle = useCallback(
    (id: AppId) => setOpenApp((current) => (current === id ? null : id)),
    []
  )
  const open = useCallback((id: AppId) => setOpenApp(id), [])
  const handSupported = isHandControlSupported()

  return (
    <S.Home>
      <ExemploBanner show={showExemploBanner} />
      <MenuBar openApp={open} clockOpen={openApp === 'clock'} setClockOpen={setterFor('clock')} onHandControl={handSupported ? () => setHandHelpOpen(true) : undefined}/>
      <S.Desktop $background={background}>
        <DesktopIcons openApp={open} />
        <PostIt texto={perfil.disponibilidade} />
        <SobreApp isOpen={openApp === 'sobre'} onClose={() => setterFor('sobre')(false)} onVerProjetos={() => open('projetos')} />
        <ProjetosApp isOpen={openApp === 'projetos'} onClose={() => setterFor('projetos')(false)} />
        <JogosApp isOpen={openApp === 'jogos'} onClose={() => setterFor('jogos')(false)} />
        <TextoApp isOpen={openApp === 'texto'} onClose={() => setterFor('texto')(false)} />
        <GalleryApp bgPreferencesOpen={openApp === "gallery"} setBgPreferencesOpen={setterFor("gallery")} background={background} setBackground={setBackground}/>
        <ClockApp clockOpen={openApp === 'clock'} setClockOpen={setterFor('clock')}/>
        <PaintApp paintOpen={openApp === 'paint'} setPaintOpen={setterFor('paint')}/>
      </S.Desktop>
      <AppMenu openApp={openApp} toggle={toggle} />
      {handSupported && (
        <HandControl open={handHelpOpen} onOpenChange={setHandHelpOpen} onCloseApp={() => setOpenApp(null)} />
      )}
    </S.Home>
  )
}
