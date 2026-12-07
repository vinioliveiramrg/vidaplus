// =====================================================================
// CONTROLLER (servidor)
// @CLASSE DiarioController  (@VCP Controle)
// @UC07 Registrar Última Doação e Acompanhar Cronômetro de Aptidão
// @RN03 via RegraIntervaloDoacao (Strategy, @ADR-010)
// Sequência: @SD07
// =====================================================================
import { RegistroDoacaoRepository } from '../model/persistence/repositorios.js'
import { RegistroDoacao } from '../model/entities/RegistroDoacao.js'
import { RegraIntervaloDoacao } from '../model/rules/RegraIntervaloDoacao.js'

export const DiarioController = {
  listarHistorico(doadorId) {
    // @SD07 msg 3: DiarioController -> RegistroDoacao: listarHistorico(doadorId)
    return RegistroDoacaoRepository.consultar(
      'SELECT * FROM registros_doacao WHERE doador_id = $1 ORDER BY data DESC', [doadorId])
  },

  async registrarDoacao(doador, data, hemocentroId = null) {
    // @SD07 msg 12: DiarioController -> registro : RegistroDoacao: criar(doador, data) (cria)
    const registro = new RegistroDoacao({ doadorId: doador.id, data, hemocentroId })
    // @SD07 msg 13: DiarioController -> registro : RegistroDoacao: validar()
    const erros = registro.validar() // A1: data futura
    // @SD07 msg 14: DiarioController --> TelaDiario: erro
    if (erros.length) return { ok: false, erros }
    // @SD07 msg 16: DiarioController -> RegistroDoacao: salvar(registro)
    await RegistroDoacaoRepository.salvar(registro)
    return { ok: true, registro }
  },

  async obterCronometro(doador) {
    const [ultima] = await this.listarHistorico(doador.id)
    if (!ultima) return null
    // @SD07 msg 4: DiarioController -> RegraIntervaloDoacao: calcular(sexo, dataUltimaDoacao)
    return { ultimaData: ultima.data, ...RegraIntervaloDoacao.calcular(doador.sexo, ultima.data) }
  },
}
