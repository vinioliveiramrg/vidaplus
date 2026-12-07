// =====================================================================
// CONTROLLER (servidor)
// @CLASSE TriagemController  (@VCP Controle)
// @UC02 Realizar Triagem Virtual de Aptidão
// @RNF02 / @RN06 As respostas são avaliadas EM MEMÓRIA e descartadas:
//        este controller NÃO chama nenhum repositório.
// Sequência: @SD02
// =====================================================================
import { RegrasTriagem } from '../model/rules/RegrasTriagem.js'
import { ResultadoTriagem } from '../model/entities/ResultadoTriagem.js'

export const TriagemController = {
  avaliar(respostas) {
    const r = { ...respostas, idade: Number(respostas.idade), peso: Number(respostas.peso) }
    // @SD02 msg 4: TriagemController -> RegraTriagemStrategy: avaliar(respostas)
    const impedimentos = RegrasTriagem.map((regra) => regra.avaliar(r)).filter(Boolean)
    // @SD02 msg 6: TriagemController -> resultado : ResultadoTriagem: criar(impedimentos) (cria)
    return new ResultadoTriagem(impedimentos)
  },
}
