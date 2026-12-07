// =====================================================================
// CONTROLLER (lado cliente) — fachada do CompatibilidadeController do servidor
// @UC03  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// =====================================================================
import { get } from '../api/cliente.js'

export const CompatibilidadeController = {
  tipos: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  consultar: (tipo) => get(`/compatibilidade/${encodeURIComponent(tipo)}`),
}
