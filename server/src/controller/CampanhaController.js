// =====================================================================
// CONTROLLER (servidor)
// @CLASSE CampanhaController  (@VCP Controle)
// @UC04 Visualizar e Filtrar Feed   (Sequência @SD04)
// @UC05 Publicar Campanha           (Sequência @SD05)
// @UC10 Encerrar Campanha           (Sequência @SD10)
// @ESTADO Campanha — dispara as transições da entidade
// =====================================================================
import { CampanhaRepository, MunicipioRepository, UsuarioRepository } from '../model/persistence/repositorios.js'
import { Campanha } from '../model/entities/Campanha.js'
import { RegraCompatibilidade } from '../model/rules/RegraCompatibilidade.js'
import { EventBus, Eventos } from '../model/events/EventBus.js'
import { OrigemCampanha, Papel } from '../model/enums.js'

// junta dados para a View (nome da cidade, nome do autor)
async function paraVisao(campanha, usuario = null) {
  // @SD04 msg 8: CampanhaController -> Municipio, Usuario: buscarPorId()  (nome da cidade e do autor)
  const [municipio, autor] = await Promise.all([
    MunicipioRepository.buscarPorId(campanha.municipioId),
    UsuarioRepository.buscarPorId(campanha.autorId),
  ])
  return {
    campanha,
    municipio,
    autor: autor?.nome ?? 'Usuário',
    podeEncerrar: campanha.estaAtiva() && campanha.podeSerEncerradaPor(usuario),
  }
}

export const CampanhaController = {
  // @ESTADO ATIVA --> EXPIRADA para todas as campanhas vencidas
  async atualizarExpiracoes() {
    // @SD04 msg 4: CampanhaController -> Campanha: listar()
    const campanhas = await CampanhaRepository.listar()
    for (const c of campanhas) {
      // @SD04 msg 5: CampanhaController -> campanha : Campanha: verificarExpiracao()  [ATIVA → EXPIRADA se a data limite passou]
      if (c.verificarExpiracao()) await CampanhaRepository.salvar(c)
    }
  },

  async listarFeed({ municipioId = '', urgencia = '', compativelCom = '', tipoSanguineo = '' } = {}) {
    // @SD04 msg 3: CampanhaController -> CampanhaController: atualizarExpiracoes()
    await this.atualizarExpiracoes()
    // @SD04 msg 6: CampanhaController -> RegraCompatibilidade: doaPara(tipoDoDoador)
    const tiposCompativeis = compativelCom ? RegraCompatibilidade.doaPara(compativelCom) : null
    // @SD04 msg 7: CampanhaController -> Campanha: listarAtivas(cidade, tipoSanguineo, urgencia, tiposCompativeis)
    const ativas = await CampanhaRepository.listarAtivas({ municipioId, urgencia, tipoSanguineo, tiposCompativeis })
    return Promise.all(ativas.map((c) => paraVisao(c)))
  },

  async detalhar(id, usuario = null) {
    await this.atualizarExpiracoes()
    // @SD04 msg 15: CampanhaController -> Campanha: buscarPorId(id)
    const c = await CampanhaRepository.buscarPorId(id)
    // @SD04 msg 16: CampanhaController --> TelaDetalheCampanha: campanha, podeEncerrar
    return c ? paraVisao(c, usuario) : null
  },

  async publicar(dados, usuario) {
    if (!usuario) return { ok: false, erros: ['Faça login para publicar.'] }
    // @SD05 msg 4: CampanhaController -> campanha : Campanha: criar(dados, origem, ATIVA) (cria)  [origem = COMUNITARIA (doador) ou INSTITUCIONAL (gestor)]
    const campanha = new Campanha({
      ...dados,
      id: undefined, status: undefined, criadaEm: undefined, // nunca vêm do cliente
      autorId: usuario.id,
      origem: usuario.papel === Papel.HEMOCENTRO ? OrigemCampanha.INSTITUCIONAL : OrigemCampanha.COMUNITARIA,
    })
    // @SD05 msg 5: CampanhaController -> campanha : Campanha: validar()
    const erros = campanha.validar()
    // @SD05 msg 6: CampanhaController --> TelaNovaCampanha: erros
    if (erros.length) return { ok: false, erros }
    // @SD05 msg 8: CampanhaController -> Campanha: salvar(campanha)
    await CampanhaRepository.salvar(campanha)
    // @SD05 msg 9: CampanhaController ->> EventBus: publicar('CampanhaCriadaEvent', campanha)
    // @SD08 msg 1: CampanhaController ->> EventBus: publicar('CampanhaCriadaEvent', campanha)  (vem do SD05, msg 9)
    await EventBus.publicar(Eventos.CAMPANHA_CRIADA, campanha)
    // @SD05 msg 11: CampanhaController --> TelaNovaCampanha: campanha
    return { ok: true, campanha }
  },

  async encerrar(id, usuario) {
    // @SD10 msg 6: CampanhaController -> Campanha: buscarPorId(id)
    const campanha = await CampanhaRepository.buscarPorId(id)
    if (!campanha) return { ok: false, erros: ['Campanha não encontrada.'] }
    // @SD10 msg 7: CampanhaController -> campanha : Campanha: podeSerEncerradaPor(usuario)
    if (!campanha.podeSerEncerradaPor(usuario)) return { ok: false, erros: ['Só o autor ou um hemocentro pode encerrar.'] }
    try {
      // @SD10 msg 10: CampanhaController -> campanha : Campanha: encerrar()  [ATIVA → ENCERRADA]
      campanha.encerrar() // @ESTADO ATIVA --> ENCERRADA
    } catch (e) {
      // @SD10 msg 8: CampanhaController --> TelaDetalheCampanha: erro
      return { ok: false, erros: [e.message] }
    }
    // @SD10 msg 11: CampanhaController -> Campanha: salvar(campanha)
    await CampanhaRepository.salvar(campanha)
    // @SD10 msg 12: CampanhaController --> TelaDetalheCampanha | TelaPainelGestor: campanha (ENCERRADA)
    return { ok: true, campanha }
  },

  async listarDoAutor(autorId) {
    await this.atualizarExpiracoes()
    const lista = await CampanhaRepository.listarDoAutor(autorId)
    return Promise.all(lista.map((c) => paraVisao(c)))
  },
}
