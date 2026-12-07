// =====================================================================
// CONTROLLER (servidor)
// @CLASSE AuthController  (@VCP Controle)
// @UC01 Gerenciar Conta e Perfil (Doador e Hemocentro)
// @ADR-005 JWT assinado com o id e o papel (DOADOR | HEMOCENTRO)
// @RNF02 senha guardada como hash bcrypt; nunca volta na resposta
// Sequência: @SD01
// =====================================================================
import jwt from 'jsonwebtoken'
import { UsuarioRepository, MunicipioRepository } from '../model/persistence/repositorios.js'
import { Doador } from '../model/entities/Doador.js'
import { Hemocentro } from '../model/entities/Hemocentro.js'
import { Papel } from '../model/enums.js'

const SEGREDO = () => process.env.JWT_SECRET || 'vidaplus-dev'

export const AuthController = {
  listarMunicipios() {
    return MunicipioRepository.listar('nome')
  },

  async cadastrar(dados) {
    // @SD01 msg 4: AuthController -> usuario : Doador | Hemocentro: criar(dados) (cria)
    const usuario = dados.papel === Papel.HEMOCENTRO ? new Hemocentro(dados) : new Doador(dados)
    // @SD01 msg 5: AuthController -> usuario : Doador | Hemocentro: validar()
    const erros = usuario.validar()
    if (dados.confirmarSenha !== undefined && dados.confirmarSenha !== dados.senha) {
      erros.push('As senhas não conferem.')
    }
    // @SD01 msg 6: AuthController -> Usuario: buscarPorEmail(email)
    if (usuario.email && (await UsuarioRepository.buscarPorEmail(usuario.email))) {
      erros.push('E-mail já cadastrado. Faça login.')
    }
    // @SD01 msg 7: AuthController --> TelaCadastro: erros
    if (erros.length) return { ok: false, erros }
    // @SD01 msg 9: AuthController -> usuario : Doador | Hemocentro: protegerSenha()
    await usuario.protegerSenha() // bcrypt (@RNF02)
    // @SD01 msg 10: AuthController -> Usuario: salvar(usuario)
    await UsuarioRepository.salvar(usuario)
    // @SD01 msg 11: AuthController -> AuthController: criarSessao(usuario)
    const token = this.criarSessao(usuario)
    return { ok: true, usuario: usuario.semSenha(), token }
  },

  // papel = "Tipo de acesso" escolhido na tela: DOADOR ou HEMOCENTRO (Gestor) — RN09
  async login(email, senha, papel) {
    // @SD01 msg 17: AuthController -> Usuario: buscarPorEmail(email)
    const usuario = await UsuarioRepository.buscarPorEmail(email ?? '')
    // @SD01 msg 18: AuthController -> usuario : Doador | Hemocentro: autenticar(senha)
    if (!usuario || !usuario.autenticar(senha)) {
      return { ok: false, erros: ['E-mail ou senha incorretos.'] }
    }
    // @SD01 msg 19: AuthController --> TelaLogin: erros
    if (papel && usuario.papel !== papel) {
      const nome = usuario.papel === Papel.HEMOCENTRO ? 'Gestor' : 'Doador'
      return { ok: false, erros: [`Esta conta é de ${nome}. Troque o tipo de acesso.`] }
    }
    // @SD01 msg 21: AuthController -> AuthController: criarSessao(usuario)
    const token = this.criarSessao(usuario)
    return { ok: true, usuario: usuario.semSenha(), token }
  },

  // JWT com validade de 8 horas
  criarSessao(usuario) {
    return jwt.sign({ sub: usuario.id, papel: usuario.papel }, SEGREDO(), { expiresIn: '8h' })
  },

  // usado pelo middleware de autenticação
  verificarToken(token) {
    try {
      return jwt.verify(token, SEGREDO())
    } catch {
      return null
    }
  },

  async usuarioLogado(id) {
    const u = await UsuarioRepository.buscarPorId(id)
    return u ? u.semSenha() : null
  },

  // @UC01 passo 4 — editar perfil (ex.: cidade, tipo, horário do hemocentro)
  async atualizarPerfil(usuarioId, alteracoes) {
    // @SD01 msg 26: AuthController -> Usuario: buscarPorId(usuarioId)
    const atual = await UsuarioRepository.buscarPorId(usuarioId)
    if (!atual) return { ok: false, erros: ['Usuário não encontrado.'] }
    const Classe = atual.papel === Papel.HEMOCENTRO ? Hemocentro : Doador
    // e-mail, papel e senha não mudam por esta tela
    const { email: _e, papel: _p, senha: _s, senhaHash: _h, id: _i, ...permitidas } = alteracoes
    const atualizado = new Classe({ ...atual, ...permitidas, id: atual.id, email: atual.email, senhaHash: atual.senhaHash })
    // @SD01 msg 27: AuthController -> usuario : Doador | Hemocentro: validar()
    const erros = atualizado.validar()
    if (erros.length) return { ok: false, erros }
    // @SD01 msg 28: AuthController -> Usuario: salvar(usuario)
    await UsuarioRepository.salvar(atualizado)
    return { ok: true, usuario: atualizado.semSenha() }
  },
}
