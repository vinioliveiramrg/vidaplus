// =====================================================================
// CONTROLLER (lado cliente) — fachada do DiarioController do servidor
// @UC07  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// =====================================================================
import { get, post } from '../api/cliente.js'

export const DiarioController = {
  // { historico: [...], cronometro: {...} | null }
  carregar: async () => {
    const r = await get('/diario')
    return r.ok === false ? { historico: [], cronometro: null } : r
  },

  registrarDoacao: (_doador, data) => post('/diario', { data }),
}
