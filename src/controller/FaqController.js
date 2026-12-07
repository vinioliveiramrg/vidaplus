// =====================================================================
// CONTROLLER (lado cliente) — fachada do FaqController do servidor
// @UC09  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// =====================================================================
import { get, qs } from '../api/cliente.js'

export const FaqController = {
  listarPorCategoria: async (termo = '') => {
    const r = await get('/faq' + qs({ termo }))
    return r.ok === false ? {} : r
  },
}
