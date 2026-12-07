// =====================================================================
// CONTROLLER (servidor)
// @CLASSE NotificacaoController — Motor de Notificações Direcionadas (@VCP Controle)
// @UC08 Receber e Gerenciar Notificações Direcionadas
// @RN05 critério de disparo  @RN04 compatibilidade
// @ADR-009 é OUVINTE do evento 'CampanhaCriadaEvent' (Observer)
// Sequência: @SD08 (continuação da @SD05)
// =====================================================================
import { NotificacaoRepository, UsuarioRepository, MunicipioRepository } from '../model/persistence/repositorios.js'
import { Notificacao } from '../model/entities/Notificacao.js'
import { RegraCompatibilidade } from '../model/rules/RegraCompatibilidade.js'
import { EventBus, Eventos } from '../model/events/EventBus.js'
import { query } from '../config/db.js'

let iniciado = false

export const NotificacaoController = {
  // chamado uma única vez em server.js: registra o ouvinte no EventBus
  iniciar() {
    if (iniciado) return
    iniciado = true
    // @SD05 msg 10: EventBus ->> NotificacaoController: aoCriarCampanha(campanha)  (continua no SD08)
    // @SD08 msg 2: EventBus ->> NotificacaoController: aoCriarCampanha(campanha)
    EventBus.assinar(Eventos.CAMPANHA_CRIADA, (campanha) => this.aoCriarCampanha(campanha))
  },

  async aoCriarCampanha(campanha) {
    if (!campanha.estaAtiva()) return 0
    const cidade = (await MunicipioRepository.buscarPorId(campanha.municipioId))?.nome ?? ''
    // @SD08 msg 3: NotificacaoController -> Usuario: listarDoadoresDaCidade(cidade, exceto autor)
    const daCidade = await UsuarioRepository.listarDoadoresDaCidade(campanha.municipioId, campanha.autorId)
    const elegiveis = daCidade.filter((d) =>
      // @SD08 msg 4: NotificacaoController -> RegraCompatibilidade: podeDoar(tipoDoador, tipoCampanha)
      RegraCompatibilidade.podeDoar(d.tipoSanguineo, campanha.tipoSanguineo),
    )
    for (const d of elegiveis) {
      // @SD08 msg 6: NotificacaoController -> Notificacao: salvar(notificacao)
      await NotificacaoRepository.salvar(
        // @SD08 msg 5: NotificacaoController -> notificacao : Notificacao: criar(NAO_LIDA) (cria)
        new Notificacao({
          destinatarioId: d.id,
          campanhaId: campanha.id,
          mensagem: `Nova campanha compatível em ${cidade}: ${campanha.tipoSanguineo} (${campanha.hospital}).`,
        }),
      )
    }
    EventBus.publicar(Eventos.NOTIFICACOES_ALTERADAS, { quantidade: elegiveis.length })
    return elegiveis.length // A1: zero = nenhuma notificação disparada
  },

  listar(usuarioId) {
    // @SD08 msg 12: NotificacaoController -> Notificacao: listarPorDestinatario(usuarioId)
    return NotificacaoRepository.consultar(
      'SELECT * FROM notificacoes WHERE destinatario_id = $1 ORDER BY criada_em DESC', [usuarioId])
  },

  async contarNaoLidas(usuarioId) {
    const { rows } = await query(
      "SELECT COUNT(*)::int AS total FROM notificacoes WHERE destinatario_id = $1 AND status = 'NAO_LIDA'", [usuarioId])
    // @SD08 msg 9: NotificacaoController --> SinoNotificacoes: totalNaoLidas
    return rows[0].total
  },

  // @ESTADO Notificacao NAO_LIDA --> LIDA (só o destinatário pode marcar)
  async marcarComoLida(id, usuarioId) {
    const n = await NotificacaoRepository.buscarPorId(id)
    if (!n || n.destinatarioId !== usuarioId) return { ok: false, erros: ['Notificação não encontrada.'] }
    // @SD08 msg 17: NotificacaoController -> notificacao : Notificacao: marcarComoLida()  [NAO_LIDA → LIDA]
    n.marcarComoLida()
    // @SD08 msg 18: NotificacaoController -> Notificacao: salvar(notificacao)
    await NotificacaoRepository.salvar(n)
    return { ok: true, notificacao: n }
  },

  async marcarTodasComoLidas(usuarioId) {
    const lista = await this.listar(usuarioId)
    for (const n of lista.filter((x) => !x.lida)) await this.marcarComoLida(n.id, usuarioId)
    return { ok: true }
  },
}
