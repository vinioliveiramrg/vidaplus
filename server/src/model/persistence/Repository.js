// =====================================================================
// MODEL | Persistência
// @VCP Persistência — Repositório genérico (CRUD) sobre o PostgreSQL.
//      Converte linha do banco (snake_case) <-> instância da entidade
//      (camelCase). Cada entidade do diagrama de classes tem o seu.
// @ADR-003
// =====================================================================
import { query } from '../../config/db.js'

const paraCamel = (s) => s.replace(/_([a-z])/g, (_, l) => l.toUpperCase())
const paraSnake = (s) => s.replace(/[A-Z]/g, (l) => '_' + l.toLowerCase())

export class Repository {
  // colunas: lista de atributos da entidade (camelCase) que viram colunas
  constructor(tabela, colunas, fabrica) {
    this.tabela = tabela
    this.colunas = colunas
    this.fabrica = fabrica
  }

  linhaParaEntidade(linha) {
    const obj = {}
    for (const [k, v] of Object.entries(linha)) obj[paraCamel(k)] = v instanceof Date ? v.toISOString() : v
    return this.fabrica(obj)
  }

  async consultar(sql, params = []) {
    const { rows } = await query(sql, params)
    return rows.map((l) => this.linhaParaEntidade(l))
  }

  listar(ordem = 'id') {
    return this.consultar(`SELECT * FROM ${this.tabela} ORDER BY ${ordem}`)
  }

  async buscarPorId(id) {
    const [e] = await this.consultar(`SELECT * FROM ${this.tabela} WHERE id = $1`, [id])
    return e ?? null
  }

  // INSERT ... ON CONFLICT DO UPDATE  (insere ou atualiza)
  async salvar(entidade) {
    const cols = this.colunas.map(paraSnake)
    const valores = this.colunas.map((c) => entidade[c] ?? null)
    const marcadores = cols.map((_, i) => `$${i + 1}`).join(', ')
    const atualiza = cols.filter((c) => c !== 'id').map((c) => `${c} = EXCLUDED.${c}`).join(', ')
    await query(
      `INSERT INTO ${this.tabela} (${cols.join(', ')}) VALUES (${marcadores})
       ON CONFLICT (id) DO UPDATE SET ${atualiza}`,
      valores,
    )
    return entidade
  }
}
