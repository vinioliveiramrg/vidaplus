// =====================================================================
// MODEL | Entidade
// @CLASSE RegistroDoacao — item do Diário de Doações
// @VCP Entidade
// @UC07
// =====================================================================

export class RegistroDoacao {
  constructor({ id, doadorId, data, hemocentroId = null }) {
    this.id = id ?? crypto.randomUUID()
    this.doadorId = doadorId
    this.data = data // 'AAAA-MM-DD'
    this.hemocentroId = hemocentroId
  }

  // @UC07 fluxo alternativo A1 — data futura é rejeitada
  validar(hoje = new Date()) {
    const erros = []
    if (!this.data) erros.push('Informe a data da doação.')
    else if (new Date(this.data + 'T00:00:00') > hoje) erros.push('A data não pode ser futura.')
    return erros
  }
}
