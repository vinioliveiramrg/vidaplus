// =====================================================================
// MODEL | Entidade
// @CLASSE ArtigoFAQ — Central de Educação
// @VCP Entidade
// @UC09
// =====================================================================

export class ArtigoFAQ {
  constructor({ id, categoria, pergunta, resposta }) {
    this.id = id
    this.categoria = categoria // 'Preparo Pré-Doação' | 'Cuidados Pós-Doação' | 'Mitos e Verdades'
    this.pergunta = pergunta
    this.resposta = resposta
  }

  // @UC09 fluxo alternativo A1 — busca por palavra-chave
  contem(termo) {
    const t = termo.trim().toLowerCase()
    return !t || this.pergunta.toLowerCase().includes(t) || this.resposta.toLowerCase().includes(t)
  }
}
