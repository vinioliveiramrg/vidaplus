// =====================================================================
// CONTROLLER (servidor)
// @CLASSE HemocentroController  (@VCP Controle)
// @UC06 Localizar Hemocentros Próximos no Mapa
// @RNF03 / @ADR-008 a lista textual não depende do mapa; a posição do
//        usuário (GPS) é obtida no navegador e enviada como parâmetro.
// Sequência: @SD06
// =====================================================================
import { UsuarioRepository, MunicipioRepository } from '../model/persistence/repositorios.js'
import { distanciaKm } from '../model/rules/Distancia.js'

export const HemocentroController = {
  async listar({ municipioId = '', posicao = null } = {}) {
    // @SD06 msg 3: HemocentroController -> Hemocentro: listarHemocentros()
    const [hemocentros, municipios] = await Promise.all([UsuarioRepository.listarHemocentros(), MunicipioRepository.listar()])
    const porId = Object.fromEntries(municipios.map((m) => [m.id, m]))
    return hemocentros
      .filter((h) => !municipioId || h.municipioId === municipioId)
      .map((h) => ({
        hemocentro: h.semSenha(),
        municipio: porId[h.municipioId] ?? null,
        // @SD06 msg 10: HemocentroController -> Distancia: distanciaKm(posicaoUsuario, hemocentro)
        distancia: posicao ? distanciaKm(posicao.lat, posicao.lng, h.latitude, h.longitude) : null,
      }))
      // @SD06 msg 11: HemocentroController --> TelaHemocentros: hemocentros ordenados por distância
      .sort((a, b) => (a.distancia ?? 0) - (b.distancia ?? 0))
  },

  async buscar(id) {
    // @SD11 msg 3: HemocentroController -> Hemocentro: buscarPorId(hemocentroId)
    const h = await UsuarioRepository.buscarPorId(id)
    return h && h.papel === 'HEMOCENTRO' ? h.semSenha() : null
  },
}
