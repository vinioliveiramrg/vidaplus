// =====================================================================
// MODEL | Regras
// @CLASSE RegraCompatibilidade (Motor de Compatibilidade ABO/Rh)
// @RN04 Matriz oficial de compatibilidade (concentrado de hemácias)
// @UC03 @UC04 (filtro "Compatíveis comigo") @UC08 (notificação direcionada)
// =====================================================================

const DOA_PARA = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
}

const RECEBE_DE = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
}

export const RegraCompatibilidade = {
  doaPara(tipo) {
    return DOA_PARA[tipo] ?? []
  },
  recebeDe(tipo) {
    return RECEBE_DE[tipo] ?? []
  },
  // doador do tipo X pode doar para paciente do tipo Y?
  podeDoar(tipoDoador, tipoReceptor) {
    return this.doaPara(tipoDoador).includes(tipoReceptor)
  },
}
