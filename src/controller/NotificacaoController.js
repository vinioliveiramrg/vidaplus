// =====================================================================
// CONTROLLER (lado cliente) — fachada do NotificacaoController do servidor
// @UC08  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// O sino reconta quando o usuário age e, a cada 20 s, busca notificações
// criadas por campanhas de outros usuários.
// =====================================================================
import { get, patch, avisarNotificacoes } from '../api/cliente.js'

export const NotificacaoController = {
  listar: async () => {
    const r = await get('/notificacoes')
    return Array.isArray(r) ? r : []
  },

  contarNaoLidas: async () => (await get('/notificacoes/nao-lidas')).total ?? 0,

  async marcarComoLida(id) {
    const r = await patch(`/notificacoes/${id}/lida`)
    avisarNotificacoes()
    return r
  },

  async marcarTodasComoLidas() {
    const r = await patch('/notificacoes/lidas')
    avisarNotificacoes()
    return r
  },

  observarAlteracoes(callback) {
    window.addEventListener('vidaplus:notificacoes', callback)
    const timer = setInterval(callback, 20000)
    return () => {
      window.removeEventListener('vidaplus:notificacoes', callback)
      clearInterval(timer)
    }
  },
}
