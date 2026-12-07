// =====================================================================
// VIEW | Formatação de dados para exibição (não é regra de negócio)
// =====================================================================

export function formatarData(iso) {
  if (!iso) return ''
  const [a, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${a}`
}

export const ROTULO_URGENCIA = { CRITICA: 'Crítica', ALTA: 'Alta', NORMAL: 'Normal' }
