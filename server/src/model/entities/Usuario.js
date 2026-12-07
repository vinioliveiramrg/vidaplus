// =====================================================================
// MODEL | Entidade
// @CLASSE Usuario (abstrata) — superclasse de Doador e Hemocentro
// @VCP Entidade
// @UC01 Gerenciar Conta e Perfil
// @RNF02 a senha só existe em texto durante o cadastro; no banco fica o
//        hash bcrypt (coluna usuarios.senha_hash) e nunca sai na API.
// =====================================================================
import bcrypt from 'bcryptjs'

export class Usuario {
  constructor({ id, nome, email, senha, senhaHash, papel, municipioId }) {
    if (new.target === Usuario) {
      throw new Error('Usuario é abstrata: use Doador ou Hemocentro')
    }
    this.id = id ?? crypto.randomUUID()
    this.nome = nome
    this.email = email?.trim().toLowerCase()
    this.senha = senha // texto puro: só no cadastro, antes do hash
    this.senhaHash = senhaHash
    this.papel = papel
    this.municipioId = municipioId
  }

  // @UC01 passo 2 — valida formato dos dados (fluxo alternativo A2)
  validar() {
    const erros = []
    if (!this.nome || this.nome.trim().length < 3) erros.push('Nome deve ter ao menos 3 letras.')
    if (!/^\S+@\S+\.\S+$/.test(this.email ?? '')) erros.push('E-mail inválido.')
    if (!this.senhaHash && (!this.senha || this.senha.length < 6)) erros.push('Senha deve ter ao menos 6 caracteres.')
    if (!this.municipioId) erros.push('Selecione a cidade.')
    return erros
  }

  // gera o hash bcrypt antes de salvar e descarta a senha em texto
  async protegerSenha() {
    if (this.senha) {
      this.senhaHash = await bcrypt.hash(this.senha, 10)
      this.senha = undefined
    }
  }

  autenticar(senhaInformada) {
    return !!this.senhaHash && bcrypt.compareSync(senhaInformada ?? '', this.senhaHash)
  }

  // dados que podem ir para a View (sem senha nem hash)
  semSenha() {
    const { senha: _s, senhaHash: _h, ...publico } = this
    return publico
  }

  // garante que senha/hash nunca saiam em uma resposta JSON da API
  toJSON() {
    return this.semSenha()
  }
}
