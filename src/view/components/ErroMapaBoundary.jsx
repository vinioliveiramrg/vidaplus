// =====================================================================
// VIEW | Componente — Error Boundary do mapa
// @ADR-008 Se o mapa quebrar, mostra um aviso e a lista textual continua
// @UC06 fluxo alternativo A2
// =====================================================================
import { Component } from 'react'

export class ErroMapaBoundary extends Component {
  state = { erro: false }

  static getDerivedStateFromError() {
    return { erro: true }
  }

  render() {
    if (this.state.erro) {
      return <div className="alerta alerta-info">Mapa indisponível no momento. Use a lista abaixo.</div>
    }
    return this.props.children
  }
}
