// =====================================================================
// CONTROLLER (servidor)
// @CLASSE FaqController  (@VCP Controle)
// @UC09 Consultar Central de Educação (FAQ)
// Sequência: @SD09
// =====================================================================
import { ArtigoFAQRepository } from '../model/persistence/repositorios.js'

export const FaqController = {
  async listarPorCategoria(termo = '') {
    const grupos = {}
    // @SD09 msg 3: FaqController -> ArtigoFAQ: listar()
    const artigos = await ArtigoFAQRepository.listar()
    artigos
      // @SD09 msg 4: FaqController -> artigo : ArtigoFAQ: contem(termo)
      .filter((a) => a.contem(termo)) // A1: busca por palavra-chave
      .forEach((a) => (grupos[a.categoria] ??= []).push(a))
    // @SD09 msg 5: FaqController --> TelaFAQ: artigos agrupados por categoria
    return grupos // { 'Preparo Pré-Doação': [...], ... }
  },
}
