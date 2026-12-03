import { Component, ReactNode } from 'react'
import { Button } from '@mui/material'
import * as S from './PaintApp.styles'

type Props = {
  children: ReactNode
  /** Called before retrying, e.g. to recreate a React.lazy import. */
  onRetry?: () => void
  /** Shown as "Não foi possível carregar {appName}." */
  appName?: string
}
type State = { failed: boolean }

/** Keeps a failed lazy load of an editor inside its window instead of blanking the desktop. */
export class PaintLoadBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <S.Loading>
        <div style={{ textAlign: 'center' }}>
          <p style={{ marginBottom: 12 }}>Não foi possível carregar {this.props.appName ?? 'a Pintura'}.</p>
          <Button variant="contained" onClick={() => { this.props.onRetry?.(); this.setState({ failed: false }) }}>
            Tentar de novo
          </Button>
        </div>
      </S.Loading>
    )
  }
}
