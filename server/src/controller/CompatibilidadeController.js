// =====================================================================
// CONTROLLER (servidor)
// @CLASSE CompatibilidadeController  (@VCP Controle)
// @UC03 Consultar Compatibilidade Sanguínea Dinâmica
// @RN04 aplica RegraCompatibilidade
// Sequência: @SD03
// =====================================================================
import { RegraCompatibilidade } from '../model/rules/RegraCompatibilidade.js'
import { TIPOS_SANGUINEOS } from '../model/enums.js'

export const CompatibilidadeController = {
  tipos: TIPOS_SANGUINEOS,

  consultar(tipo) {
    return {
      tipo,
      // @SD03 msg 5: CompatibilidadeController -> RegraCompatibilidade: doaPara(tipo)
      doaPara: RegraCompatibilidade.doaPara(tipo),
      // @SD03 msg 6: CompatibilidadeController -> RegraCompatibilidade: recebeDe(tipo)
      recebeDe: RegraCompatibilidade.recebeDe(tipo),
    }
  },
}
