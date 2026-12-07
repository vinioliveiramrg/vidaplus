// =====================================================================
// CONTROLLER (lado cliente) — fachada do AgendamentoController do servidor
// @UC11  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// =====================================================================
import { get, post, patch } from '../api/cliente.js'

const lista = (r) => (Array.isArray(r) ? r : [])

export const AgendamentoController = {
  agendar: (_doador, hemocentroId, data, horario) => post('/agendamentos', { hemocentroId, data, horario }),
  listarDoDoador: async () => lista(await get('/agendamentos/meus')),
  listarDoHemocentro: async () => lista(await get('/agendamentos/hemocentro')),
  cancelar: (id) => patch(`/agendamentos/${id}/cancelar`),
  confirmarComparecimento: (id) => patch(`/agendamentos/${id}/confirmar`),
}
