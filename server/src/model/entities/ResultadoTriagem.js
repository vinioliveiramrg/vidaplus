// =====================================================================
// MODEL | Entidade (transiente — NUNCA é persistida, RNF02 / RN06)
// @CLASSE ResultadoTriagem
// @VCP Entidade
// @UC02
// =====================================================================

export class ResultadoTriagem {
  constructor(impedimentos = []) {
    this.impedimentos = impedimentos // [{ motivo, prazo }]
  }

  get apto() {
    return this.impedimentos.length === 0
  }

  get status() {
    return this.apto ? 'Apto' : 'Inapto Temporariamente'
  }

  toJSON() {
    return { apto: this.apto, status: this.status, impedimentos: this.impedimentos }
  }
}
