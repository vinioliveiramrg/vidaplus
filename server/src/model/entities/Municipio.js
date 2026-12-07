// =====================================================================
// MODEL | Entidade
// @CLASSE Municipio (substitui "cidade" em texto livre)
// @VCP Entidade
// =====================================================================

export class Municipio {
  constructor({ id, nome, uf }) {
    this.id = id
    this.nome = nome
    this.uf = uf
  }

  get rotulo() {
    return `${this.nome} - ${this.uf}`
  }

  toJSON() {
    return { id: this.id, nome: this.nome, uf: this.uf, rotulo: this.rotulo }
  }
}
