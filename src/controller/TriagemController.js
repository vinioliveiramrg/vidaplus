// =====================================================================
// CONTROLLER (lado cliente) — fachada do TriagemController do servidor
// @UC02  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// =====================================================================
import { post } from '../api/cliente.js'

export const TriagemController = {
  avaliar: (respostas) => post('/triagem', respostas),
}
