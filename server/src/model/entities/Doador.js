// =====================================================================
// MODEL | Entidade
// @CLASSE Doador (herda de Usuario)
// @VCP Entidade
// @UC01 @UC03 @UC07
// =====================================================================
import { Usuario } from './Usuario.js'
import { Papel, Sexo, TIPOS_SANGUINEOS } from '../enums.js'

export class Doador extends Usuario {
  constructor({ sexo, tipoSanguineo, ...base }) {
    super({ ...base, papel: Papel.DOADOR })
    this.sexo = sexo
    this.tipoSanguineo = tipoSanguineo // ex.: 'O-' (ABO + fator Rh)
  }

  validar() {
    const erros = super.validar()
    if (!Object.values(Sexo).includes(this.sexo)) erros.push('Informe o sexo biológico.')
    if (!TIPOS_SANGUINEOS.includes(this.tipoSanguineo)) erros.push('Informe o tipo sanguíneo.')
    return erros
  }
}
