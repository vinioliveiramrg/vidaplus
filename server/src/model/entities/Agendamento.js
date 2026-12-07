// =====================================================================
// MODEL | Entidade
// @CLASSE Agendamento — aberto pelo botão "Agendar" do mapa
// @VCP Entidade
// @UC11 Agendar Doação
// @ESTADO Agendamento:
//   [*] --> AGENDADO
//   AGENDADO --> CANCELADO  (cancelar(), pelo doador)
//   AGENDADO --> REALIZADO  (confirmarComparecimento(), pelo gestor)
// =====================================================================
import { StatusAgendamento } from '../enums.js'
import { dataISO } from '../datas.js'

export class Agendamento {
  constructor({ id, doadorId, hemocentroId, data, horario, status }) {
    this.id = id ?? crypto.randomUUID()
    this.doadorId = doadorId
    this.hemocentroId = hemocentroId
    this.data = data // 'AAAA-MM-DD'
    this.horario = horario // 'HH:MM'
    this.status = status ?? StatusAgendamento.AGENDADO
  }

  validar(hoje = new Date()) {
    const erros = []
    if (!this.data) erros.push('Escolha a data.')
    if (!this.horario) erros.push('Escolha o horário.')
    const hojeStr = dataISO(hoje)
    if (this.data && this.data < hojeStr) erros.push('A data não pode estar no passado.')
    return erros
  }

  // @ESTADO transição AGENDADO --> CANCELADO
  cancelar() {
    if (this.status !== StatusAgendamento.AGENDADO) throw new Error('Só é possível cancelar um agendamento ativo.')
    this.status = StatusAgendamento.CANCELADO
  }

  // @ESTADO transição AGENDADO --> REALIZADO
  confirmarComparecimento() {
    if (this.status !== StatusAgendamento.AGENDADO) throw new Error('Agendamento não está ativo.')
    this.status = StatusAgendamento.REALIZADO
  }
}
