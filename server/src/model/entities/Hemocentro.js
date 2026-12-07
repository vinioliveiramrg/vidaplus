// =====================================================================
// MODEL | Entidade
// @CLASSE Hemocentro (herda de Usuario) — conta institucional / perfil Gestor
// @VCP Entidade
// @UC01 @UC06 @UC11
// =====================================================================
import { Usuario } from './Usuario.js'
import { Papel } from '../enums.js'

export class Hemocentro extends Usuario {
  constructor({ cnpj, endereco, latitude, longitude, horarioFuncionamento, ...base }) {
    super({ ...base, papel: Papel.HEMOCENTRO })
    this.cnpj = cnpj
    this.endereco = endereco
    this.latitude = Number(latitude)
    this.longitude = Number(longitude)
    this.horarioFuncionamento = horarioFuncionamento // ex.: 'Seg a Sex, 07h às 18h'
  }

  validar() {
    const erros = super.validar()
    if (!this.cnpj || this.cnpj.replace(/\D/g, '').length !== 14) erros.push('CNPJ deve ter 14 dígitos.')
    if (!this.endereco) erros.push('Informe o endereço.')
    if (Number.isNaN(this.latitude) || Number.isNaN(this.longitude)) erros.push('Coordenadas inválidas.')
    if (!this.horarioFuncionamento) erros.push('Informe o horário de funcionamento.')
    return erros
  }
}
