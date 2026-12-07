// =====================================================================
// CONTROLLER (servidor)
// @CLASSE AgendamentoController  (@VCP Controle)
// @UC11 Agendar Doação (botão "Agendar" no mapa/lista de hemocentros)
// @ESTADO Agendamento — dispara cancelar() e confirmarComparecimento()
// Sequência: @SD11
// =====================================================================
import { AgendamentoRepository, UsuarioRepository } from '../model/persistence/repositorios.js'
import { Agendamento } from '../model/entities/Agendamento.js'
import { StatusAgendamento, Papel } from '../model/enums.js'
import { DiarioController } from './DiarioController.js'
import { dataISO } from '../model/datas.js'

async function comNomes(a) {
  const [h, d] = await Promise.all([UsuarioRepository.buscarPorId(a.hemocentroId), UsuarioRepository.buscarPorId(a.doadorId)])
  return { agendamento: a, hemocentro: h?.nome ?? '', doador: d?.nome ?? '' }
}

export const AgendamentoController = {
  async agendar(doador, hemocentroId, data, horario) {
    if (!doador || doador.papel !== Papel.DOADOR) return { ok: false, erros: ['Faça login como doador para agendar.'] }
    // @SD11 msg 7: AgendamentoController -> Hemocentro: buscarPorId(hemocentroId)
    const hemocentro = await UsuarioRepository.buscarPorId(hemocentroId)
    if (!hemocentro || hemocentro.papel !== Papel.HEMOCENTRO) return { ok: false, erros: ['Hemocentro não encontrado.'] }
    // @SD11 msg 8: AgendamentoController -> agendamento : Agendamento: criar(doador, hemocentro, data, horario) (cria, AGENDADO)
    const ag = new Agendamento({ doadorId: doador.id, hemocentroId, data, horario })
    // @SD11 msg 9: AgendamentoController -> agendamento : Agendamento: validar()
    const erros = ag.validar()
    // @SD11 msg 10: AgendamentoController --> TelaAgendamento: erros
    if (erros.length) return { ok: false, erros }
    // @SD11 msg 12: AgendamentoController -> Agendamento: salvar(agendamento)
    await AgendamentoRepository.salvar(ag) // estado inicial AGENDADO
    // @SD11 msg 13: AgendamentoController --> TelaAgendamento: agendamento
    return { ok: true, agendamento: ag }
  },

  async listarDoDoador(doadorId) {
    const lista = await AgendamentoRepository.consultar(
      'SELECT * FROM agendamentos WHERE doador_id = $1 ORDER BY data, horario', [doadorId])
    return Promise.all(lista.map(comNomes))
  },

  async listarDoHemocentro(hemocentroId) {
    const lista = await AgendamentoRepository.consultar(
      'SELECT * FROM agendamentos WHERE hemocentro_id = $1 ORDER BY data, horario', [hemocentroId])
    return Promise.all(lista.map(comNomes))
  },

  // @ESTADO AGENDADO --> CANCELADO (só o próprio doador)
  async cancelar(id, usuario) {
    const ag = await AgendamentoRepository.buscarPorId(id)
    if (!ag || ag.doadorId !== usuario.id) return { ok: false, erros: ['Agendamento não encontrado.'] }
    try {
      // @SD11 msg 17: AgendamentoController -> agendamento : Agendamento: cancelar()  [AGENDADO → CANCELADO]
      ag.cancelar()
    } catch (e) {
      return { ok: false, erros: [e.message] }
    }
    // @SD11 msg 18: AgendamentoController -> Agendamento: salvar(agendamento)
    await AgendamentoRepository.salvar(ag)
    return { ok: true, agendamento: ag }
  },

  // @ESTADO AGENDADO --> REALIZADO (gestor do hemocentro) e registra no Diário (@UC07)
  async confirmarComparecimento(id, gestor) {
    const ag = await AgendamentoRepository.buscarPorId(id)
    if (!ag || ag.hemocentroId !== gestor.id) return { ok: false, erros: ['Agendamento não encontrado.'] }
    if (ag.status !== StatusAgendamento.AGENDADO) return { ok: false, erros: ['Agendamento não está ativo.'] }
    // @SD11 msg 21: AgendamentoController -> agendamento : Agendamento: confirmarComparecimento()  [AGENDADO → REALIZADO]
    ag.confirmarComparecimento()
    // @SD11 msg 22: AgendamentoController -> Agendamento: salvar(agendamento)
    await AgendamentoRepository.salvar(ag)
    const doador = await UsuarioRepository.buscarPorId(ag.doadorId)
    const hoje = dataISO()
    // @SD11 msg 23: AgendamentoController -> DiarioController: registrarDoacao(doador, data, hemocentroId)  (reinicia o cronômetro — SD07)
    await DiarioController.registrarDoacao(doador, ag.data <= hoje ? ag.data : hoje, ag.hemocentroId)
    return { ok: true, agendamento: ag }
  },
}
