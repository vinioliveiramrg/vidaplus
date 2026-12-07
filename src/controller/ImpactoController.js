// =====================================================================
// CONTROLLER (lado cliente) — fachada do ImpactoController do servidor
// @UC12  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// =====================================================================
import { get } from '../api/cliente.js'

const VAZIO = { doadores: 0, hemocentros: 0, campanhasAtivas: 0, campanhasEncerradas: 0, campanhasComunitarias: 0, doacoes: 0, vidas: 0 }

export const ImpactoController = {
  obterIndicadores: async () => {
    const r = await get('/impacto/indicadores')
    return r.ok === false ? VAZIO : r
  },
  doacoesPorRegiao: async () => {
    const r = await get('/impacto/regioes')
    return Array.isArray(r) ? r : []
  },
  distribuicaoTipos: async () => {
    const r = await get('/impacto/tipos')
    return Array.isArray(r) ? r : []
  },
}
