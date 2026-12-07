// =====================================================================
// MODEL | Regras
// @ADR-010 Tabela de parâmetros regulatórios (no backend real: tabela
//          versionada no PostgreSQL: "parametros_regulatorios").
//          Os valores abaixo são o PADRÃO; ao iniciar, o servidor os
//          substitui pelos do banco (carregarParametros). Nenhum prazo
//          fica "hardcoded" dentro das estratégias — elas leem daqui.
// @RN01 @RN02 @RN03
// =====================================================================

export const ParametrosRegulatorios = {
  versao: 'Portaria GM/MS nº 11.685/2026',
  idadeMinima: 16,
  idadeMaxima: 69,
  pesoMinimoKg: 50,
  horasMinimasSono: 6,
  diasTatuagemComSeguranca: 7,
  mesesTatuagemSemComprovacao: 4,
  mesesEndoscopia: 4,
  horasAlcool: 12,
  semanasPosParto: 12,
  mesesLactacao: 12,
  intervaloDiasMasculino: 60,
  intervaloDiasFeminino: 90,
}

// lê a tabela parametros_regulatorios e atualiza os valores em memória
export async function carregarParametros(query) {
  const { rows } = await query('SELECT chave, valor, versao FROM parametros_regulatorios')
  rows.forEach(({ chave, valor, versao }) => {
    ParametrosRegulatorios[chave] = Number.isNaN(Number(valor)) ? valor : Number(valor)
    ParametrosRegulatorios.versao = versao
  })
  return rows.length
}
