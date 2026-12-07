// =====================================================================
// MODEL | Enumerações do domínio
// @CLASSE Enumerações: Papel, Sexo, TipoSanguineo, Urgencia,
//         StatusCampanha, OrigemCampanha, StatusNotificacao, StatusAgendamento
// @ESTADO Os valores de StatusCampanha, StatusNotificacao e
//         StatusAgendamento são os ESTADOS dos diagramas de estado
// =====================================================================

export const Papel = Object.freeze({
  DOADOR: 'DOADOR',
  HEMOCENTRO: 'HEMOCENTRO', // perfil "Gestor" do protótipo
})

export const Sexo = Object.freeze({
  MASCULINO: 'MASCULINO',
  FEMININO: 'FEMININO',
})

export const TIPOS_SANGUINEOS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']

export const Urgencia = Object.freeze({
  CRITICA: 'CRITICA',
  ALTA: 'ALTA',
  NORMAL: 'NORMAL',
})

// @ESTADO Campanha: ATIVA -> ENCERRADA | ATIVA -> EXPIRADA
export const StatusCampanha = Object.freeze({
  ATIVA: 'ATIVA',
  ENCERRADA: 'ENCERRADA',
  EXPIRADA: 'EXPIRADA',
})

// Selo exibido no card: "Comunitária" (UGC) ou "Institucional"
export const OrigemCampanha = Object.freeze({
  COMUNITARIA: 'COMUNITARIA',
  INSTITUCIONAL: 'INSTITUCIONAL',
})

// @ESTADO Notificacao: NAO_LIDA -> LIDA
export const StatusNotificacao = Object.freeze({
  NAO_LIDA: 'NAO_LIDA',
  LIDA: 'LIDA',
})

// @ESTADO Agendamento: AGENDADO -> REALIZADO | AGENDADO -> CANCELADO
export const StatusAgendamento = Object.freeze({
  AGENDADO: 'AGENDADO',
  REALIZADO: 'REALIZADO',
  CANCELADO: 'CANCELADO',
})
