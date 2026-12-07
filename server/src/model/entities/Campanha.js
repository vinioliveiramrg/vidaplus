// =====================================================================
// MODEL | Entidade
// @CLASSE Campanha
// @VCP Entidade
// @UC04 @UC05 @UC10
// @ESTADO Campanha — transições implementadas em encerrar() e verificarExpiracao()
//   [*] --> ATIVA            (criação, UC05)
//   ATIVA --> ENCERRADA      (encerrar(), UC10)
//   ATIVA --> EXPIRADA       (verificarExpiracao(), data limite vencida)
//   ENCERRADA / EXPIRADA --> [*]
// =====================================================================
import { StatusCampanha, Urgencia, OrigemCampanha, TIPOS_SANGUINEOS } from '../enums.js'

export class Campanha {
  constructor({
    id, titulo, paciente, hospital, municipioId, tipoSanguineo,
    quantidadeBolsas, urgencia, descricao, dataLimite, autorId,
    origem, status, criadaEm,
  }) {
    this.id = id ?? crypto.randomUUID()
    this.titulo = titulo
    this.paciente = paciente
    this.hospital = hospital
    this.municipioId = municipioId
    this.tipoSanguineo = tipoSanguineo
    this.quantidadeBolsas = Number(quantidadeBolsas)
    this.urgencia = urgencia
    this.descricao = descricao
    this.dataLimite = dataLimite // 'AAAA-MM-DD'
    this.autorId = autorId
    this.origem = origem ?? OrigemCampanha.COMUNITARIA
    this.status = status ?? StatusCampanha.ATIVA // estado inicial
    this.criadaEm = criadaEm ?? new Date().toISOString()
  }

  // @UC05 passo 5 — validação (fluxo alternativo A1)
  validar() {
    const erros = []
    if (!this.titulo) erros.push('Informe o título.')
    if (!this.hospital) erros.push('Informe o hospital/hemocentro de destino.')
    if (!this.municipioId) erros.push('Informe a cidade.')
    if (!TIPOS_SANGUINEOS.includes(this.tipoSanguineo)) erros.push('Informe o tipo sanguíneo.')
    if (!(this.quantidadeBolsas > 0)) erros.push('Quantidade de bolsas deve ser maior que zero.')
    if (!Object.values(Urgencia).includes(this.urgencia)) erros.push('Informe a urgência.')
    if (!this.dataLimite) erros.push('Informe a data limite.')
    if (!this.descricao) erros.push('Escreva uma descrição.')
    return erros
  }

  estaAtiva() {
    return this.status === StatusCampanha.ATIVA
  }

  // @ESTADO transição ATIVA --> ENCERRADA  (@UC10)
  encerrar() {
    if (!this.estaAtiva()) throw new Error(`Campanha já está ${this.status}.`)
    this.status = StatusCampanha.ENCERRADA
  }

  // @ESTADO transição ATIVA --> EXPIRADA (guarda: hoje > dataLimite)
  verificarExpiracao(hoje = new Date()) {
    const limite = new Date(this.dataLimite + 'T23:59:59')
    if (this.estaAtiva() && hoje > limite) {
      this.status = StatusCampanha.EXPIRADA
      return true
    }
    return false
  }

  podeSerEncerradaPor(usuario) {
    return !!usuario && (usuario.id === this.autorId || usuario.papel === 'HEMOCENTRO')
  }
}
