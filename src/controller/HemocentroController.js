// =====================================================================
// CONTROLLER (lado cliente) — fachada do HemocentroController do servidor
// @UC06  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// @RNF03 / @ADR-008 o GPS é lido no navegador (msg 4) e enviado à API,
//        que calcula a distância (msg 5) e devolve a lista ordenada.
// =====================================================================
import { get, qs } from '../api/cliente.js'

export const HemocentroController = {
  listar: async ({ municipioId = '', posicao = null } = {}) => {
    const r = await get('/hemocentros' + qs({ municipioId, lat: posicao?.lat, lng: posicao?.lng }))
    return Array.isArray(r) ? r : []
  },

  buscar: async (id) => {
    const r = await get(`/hemocentros/${id}`)
    return r.ok === false ? null : r
  },

  // A1: usuário nega -> rejeita, a View mantém a lista e o filtro por cidade
  obterPosicao(timeoutMs = 3000) {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) return reject(new Error('Navegador sem GPS.'))
      // @SD06 msg 7: HemocentroController -> GeolocalizacaoNavegador: getCurrentPosition(timeout = 3 s)
      navigator.geolocation.getCurrentPosition(
        // @SD06 msg 8: GeolocalizacaoNavegador --> HemocentroController: latitude, longitude
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
        (erro) => reject(erro),
        { timeout: timeoutMs, maximumAge: 60000 },
      )
    })
  },
}
