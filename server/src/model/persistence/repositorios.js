// =====================================================================
// MODEL | Persistência
// @VCP Persistência — um repositório por entidade do diagrama de classes,
//      com as consultas SQL específicas de cada caso de uso.
// =====================================================================
import { Repository } from './Repository.js'
import { Doador } from '../entities/Doador.js'
import { Hemocentro } from '../entities/Hemocentro.js'
import { Municipio } from '../entities/Municipio.js'
import { Campanha } from '../entities/Campanha.js'
import { RegistroDoacao } from '../entities/RegistroDoacao.js'
import { Notificacao } from '../entities/Notificacao.js'
import { Agendamento } from '../entities/Agendamento.js'
import { ArtigoFAQ } from '../entities/ArtigoFAQ.js'
import { Papel } from '../enums.js'

// Usuario é abstrata: a fábrica decide se cria Doador ou Hemocentro
const fabricaUsuario = (o) => (o.papel === Papel.HEMOCENTRO ? new Hemocentro(o) : new Doador(o))

class UsuarioRepositoryClasse extends Repository {
  async buscarPorEmail(email) {
    const [u] = await this.consultar('SELECT * FROM usuarios WHERE email = $1', [email.trim().toLowerCase()])
    return u ?? null
  }
  listarDoadores() {
    return this.consultar("SELECT * FROM usuarios WHERE papel = 'DOADOR' ORDER BY nome")
  }
  listarHemocentros() {
    return this.consultar("SELECT * FROM usuarios WHERE papel = 'HEMOCENTRO' ORDER BY nome")
  }
  // @RN05: doadores da mesma cidade da campanha, exceto o autor
  listarDoadoresDaCidade(municipioId, autorId) {
    return this.consultar(
      "SELECT * FROM usuarios WHERE papel = 'DOADOR' AND municipio_id = $1 AND id <> $2",
      [municipioId, autorId],
    )
  }
}

class CampanhaRepositoryClasse extends Repository {
  // @UC04 filtros do feed em SQL
  listarAtivas({ municipioId = '', urgencia = '', tipoSanguineo = '', tiposCompativeis = null } = {}) {
    return this.consultar(
      `SELECT * FROM campanhas
        WHERE status = 'ATIVA'
          AND ($1 = '' OR municipio_id = $1)
          AND ($2 = '' OR urgencia = $2)
          AND ($3 = '' OR tipo_sanguineo = $3)
          AND ($4::text[] IS NULL OR tipo_sanguineo = ANY($4))
        ORDER BY CASE urgencia WHEN 'CRITICA' THEN 0 WHEN 'ALTA' THEN 1 ELSE 2 END, criada_em DESC`,
      [municipioId, urgencia, tipoSanguineo, tiposCompativeis],
    )
  }
  listarDoAutor(autorId) {
    return this.consultar('SELECT * FROM campanhas WHERE autor_id = $1 ORDER BY criada_em DESC', [autorId])
  }
}

export const UsuarioRepository = new UsuarioRepositoryClasse('usuarios',
  ['id', 'papel', 'nome', 'email', 'senhaHash', 'municipioId', 'sexo', 'tipoSanguineo', 'cnpj', 'endereco', 'latitude', 'longitude', 'horarioFuncionamento'],
  fabricaUsuario)
export const MunicipioRepository = new Repository('municipios', ['id', 'nome', 'uf'], (o) => new Municipio(o))
export const CampanhaRepository = new CampanhaRepositoryClasse('campanhas',
  ['id', 'titulo', 'paciente', 'hospital', 'municipioId', 'tipoSanguineo', 'quantidadeBolsas', 'urgencia', 'descricao', 'dataLimite', 'autorId', 'origem', 'status', 'criadaEm'],
  (o) => new Campanha(o))
export const RegistroDoacaoRepository = new Repository('registros_doacao', ['id', 'doadorId', 'data', 'hemocentroId'], (o) => new RegistroDoacao(o))
export const NotificacaoRepository = new Repository('notificacoes', ['id', 'destinatarioId', 'campanhaId', 'mensagem', 'status', 'criadaEm'], (o) => new Notificacao(o))
export const AgendamentoRepository = new Repository('agendamentos', ['id', 'doadorId', 'hemocentroId', 'data', 'horario', 'status'], (o) => new Agendamento(o))
export const ArtigoFAQRepository = new Repository('artigos_faq', ['id', 'categoria', 'pergunta', 'resposta'], (o) => new ArtigoFAQ(o))
