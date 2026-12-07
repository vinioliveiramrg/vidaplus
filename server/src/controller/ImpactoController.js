// =====================================================================
// CONTROLLER (servidor)
// @CLASSE ImpactoController  (@VCP Controle)
// @UC12 Consultar Indicadores de Impacto (telas Início e Impacto)
// @RN10 números calculados no banco (nada é fixo na tela)
// Sequência: @SD12
// =====================================================================
import { query } from '../config/db.js'
import { CampanhaController } from './CampanhaController.js'

const VIDAS_POR_DOACAO = 4

export const ImpactoController = {
  async obterIndicadores() {
    // @SD12 msg 7: ImpactoController -> CampanhaController: atualizarExpiracoes()
    await CampanhaController.atualizarExpiracoes()
    // @SD12 msg 8: ImpactoController -> Usuario, Campanha, RegistroDoacao: contarTotais()
    const { rows: [r] } = await query(`
      SELECT
        (SELECT COUNT(*) FROM usuarios WHERE papel = 'DOADOR')::int            AS doadores,
        (SELECT COUNT(*) FROM usuarios WHERE papel = 'HEMOCENTRO')::int        AS hemocentros,
        (SELECT COUNT(*) FROM campanhas WHERE status = 'ATIVA')::int           AS "campanhasAtivas",
        (SELECT COUNT(*) FROM campanhas WHERE status = 'ENCERRADA')::int       AS "campanhasEncerradas",
        (SELECT COUNT(*) FROM campanhas WHERE origem = 'COMUNITARIA')::int     AS "campanhasComunitarias",
        (SELECT COUNT(*) FROM registros_doacao)::int                           AS doacoes`)
    // @SD12 msg 9: ImpactoController -> ImpactoController: estimarVidas(doacoes × 4)  [RN10]
    return { ...r, vidas: r.doacoes * VIDAS_POR_DOACAO }
  },

  async doacoesPorRegiao() {
    // @SD12 msg 11: ImpactoController -> RegistroDoacao, Municipio: contarPorUF()
    const { rows } = await query(`
      SELECT COALESCE(m.uf, 'Outros') AS rotulo, COUNT(*)::int AS valor
        FROM registros_doacao r
        LEFT JOIN usuarios h ON h.id = r.hemocentro_id
        LEFT JOIN municipios m ON m.id = h.municipio_id
       GROUP BY 1 ORDER BY valor DESC`)
    return rows
  },

  async distribuicaoTipos() {
    // @SD12 msg 13: ImpactoController -> Usuario: contarDoadoresPorTipoSanguineo()
    const { rows } = await query(`
      SELECT tipo_sanguineo AS rotulo, COUNT(*)::int AS valor
        FROM usuarios WHERE papel = 'DOADOR'
       GROUP BY 1 ORDER BY valor DESC`)
    return rows
  },
}
