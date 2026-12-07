// =====================================================================
// MODEL | Regras
// @ADR-010 Padrão Strategy — interface RegraIntervaloDoacaoStrategy
//          Estratégia escolhida pelo sexo biológico do doador.
// @RN03 Intervalo fisiológico: 60 dias (M) / 90 dias (F)
// @UC07 Registrar Última Doação e Acompanhar Cronômetro
// @ESTADO Aptidão do doador — calcular() é o pseudoestado de escolha 'verif':
//   [hoje < última doação + 60/90 dias] -> AGUARDANDO_INTERVALO
//   [intervalo cumprido]                -> LIBERADO_PARA_DOAR (liberado = true)
// =====================================================================
import { ParametrosRegulatorios as P } from './ParametrosRegulatorios.js'
import { Sexo } from '../enums.js'

const IntervaloMasculinoStrategy = { diasIntervalo: () => P.intervaloDiasMasculino }
const IntervaloFemininoStrategy = { diasIntervalo: () => P.intervaloDiasFeminino }

export const RegraIntervaloDoacao = {
  estrategiaPara(sexo) {
    return sexo === Sexo.FEMININO ? IntervaloFemininoStrategy : IntervaloMasculinoStrategy
  },

  // devolve { dataLiberacao, diasRestantes, liberado }
  calcular(sexo, dataUltimaDoacao, hoje = new Date()) {
    // @SD07 msg 5: RegraIntervaloDoacao -> RegraIntervaloDoacaoStrategy: diasIntervalo()  [Masculino = 60, Feminino = 90]
    const dias = this.estrategiaPara(sexo).diasIntervalo()
    const liberacao = new Date(dataUltimaDoacao + 'T00:00:00')
    liberacao.setDate(liberacao.getDate() + dias)
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
    const diasRestantes = Math.max(0, Math.ceil((liberacao - inicioHoje) / 86400000))
    return { dataLiberacao: liberacao, diasRestantes, liberado: diasRestantes === 0, intervalo: dias }
  },
}
