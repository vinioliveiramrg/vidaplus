// =====================================================================
// CONTROLLER (lado cliente) — fachada do CampanhaController do servidor
// @UC04 @UC05 @UC10  Sequências: as mensagens "Controller -> entidade" executam no servidor
// =====================================================================
import { get, post, patch, qs, avisarNotificacoes } from '../api/cliente.js'

const lista = (r) => (Array.isArray(r) ? r : [])

export const CampanhaController = {
  listarFeed: async (filtros = {}) => lista(await get('/campanhas' + qs(filtros))),

  detalhar: async (id) => {
    const r = await get(`/campanhas/${id}`)
    return r.ok === false ? null : r
  },

  async publicar(dados) {
    const r = await post('/campanhas', dados)
    if (r.ok) avisarNotificacoes()
    return r
  },

  encerrar: (id) => patch(`/campanhas/${id}/encerrar`),

  listarDoAutor: async () => lista(await get('/campanhas/minhas')),
}
