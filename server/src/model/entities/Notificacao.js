// =====================================================================
// MODEL | Entidade
// @CLASSE Notificacao
// @VCP Entidade
// @UC08
// @ESTADO Notificacao: [*] --> NAO_LIDA --> LIDA (marcarComoLida())
// =====================================================================
import { StatusNotificacao } from '../enums.js'

export class Notificacao {
  constructor({ id, destinatarioId, campanhaId, mensagem, status, criadaEm }) {
    this.id = id ?? crypto.randomUUID()
    this.destinatarioId = destinatarioId
    this.campanhaId = campanhaId
    this.mensagem = mensagem
    this.status = status ?? StatusNotificacao.NAO_LIDA
    this.criadaEm = criadaEm ?? new Date().toISOString()
  }

  // @ESTADO transição NAO_LIDA --> LIDA
  marcarComoLida() {
    this.status = StatusNotificacao.LIDA
  }

  get lida() {
    return this.status === StatusNotificacao.LIDA
  }

  toJSON() {
    return { ...this, lida: this.lida }
  }
}
