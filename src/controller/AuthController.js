// =====================================================================
// CONTROLLER (lado cliente) — fachada do AuthController do servidor
// A View chama estes métodos; cada um faz uma requisição REST para o
// controller de mesmo nome em server/src/controller (onde ficam as regras).
// @UC01  Sequência: as mensagens "Controller -> entidade" executam no servidor (server/src/controller)
// =====================================================================
import { get, post, put, Sessao } from '../api/cliente.js'

export const AuthController = {
  listarMunicipios: async () => {
    const r = await get('/municipios')
    return Array.isArray(r) ? r : []
  },

  async cadastrar(dados) {
    const r = await post('/auth/cadastro', dados)
    if (r.ok) Sessao.salvar(r.token, r.usuario)
    return r
  },

  async login(email, senha, papel) {
    const r = await post('/auth/login', { email, senha, papel })
    if (r.ok) Sessao.salvar(r.token, r.usuario)
    return r
  },

  logout() {
    Sessao.limpar()
  },

  // usuário guardado no navegador (resposta imediata para a primeira tela)
  usuarioLogado() {
    return Sessao.token() ? Sessao.usuario() : null
  },

  // confirma no servidor se o token ainda vale e traz dados atualizados
  async recarregarUsuario() {
    if (!Sessao.token()) return null
    const r = await get('/auth/eu')
    if (r.ok === false) return null
    Sessao.salvar(null, r)
    return r
  },

  async atualizarPerfil(_usuarioId, alteracoes) {
    const r = await put('/usuarios/eu', alteracoes)
    if (r.ok) Sessao.salvar(null, r.usuario)
    return r
  },
}
