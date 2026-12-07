// =====================================================================
// VIEW | Tela de Notificações   (@VCP Fronteira: TelaNotificacoes)
// @UC08 passo 3 — ver alertas, marcar como lida, abrir campanha — @SD08
// =====================================================================
import { useNavigate } from 'react-router-dom'
import { NotificacaoController } from '../../controller/NotificacaoController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { formatarData } from '../formatar.js'
import { useCarregar } from '../useCarregar.js'

export default function NotificacoesPage() {
  // @SD08 msg 10: Doador -> TelaNotificacoes: abrirNotificacoes()  (pelo sino)
  const { usuario } = useSessao()
  const navegar = useNavigate()
  // @SD08 msg 11: TelaNotificacoes -> NotificacaoController: listar(usuarioId)
  const { dados, recarregar } = useCarregar(() => NotificacaoController.listar(usuario.id), [usuario.id])
  const lista = dados ?? []

  // @SD08 msg 15: Doador -> TelaNotificacoes: abrirNotificacao(id)
  async function abrir(n) {
    // @SD08 msg 16: TelaNotificacoes -> NotificacaoController: marcarComoLida(id)
    await NotificacaoController.marcarComoLida(n.id)
    // @SD08 msg 19: TelaNotificacoes --> Doador: abrirCampanha(campanhaId)
    navegar(`/campanha/${n.campanhaId}`)
  }

  // @SD08 msg 20: Doador -> TelaNotificacoes: marcarTodas()
  async function marcarTodas() {
    // @SD08 msg 21: TelaNotificacoes -> NotificacaoController: marcarTodasComoLidas(usuarioId)
    await NotificacaoController.marcarTodasComoLidas()
    recarregar()
  }

  return (
    <div className="pagina pagina-estreita">
      <div className="entre" style={{ marginBottom: 12 }}>
        <h1>Notificações</h1>
        {lista.some((n) => !n.lida) && (
          <button className="botao botao-secundario botao-pequeno" onClick={marcarTodas}>Marcar todas como lidas</button>
        )}
      </div>
      {/* @SD08 msg 13: TelaNotificacoes --> Doador: exibirEstadoVazio() */}
      {lista.length === 0 && <div className="card vazio">Nenhuma notificação ainda.</div>}
      {/* @SD08 msg 14: TelaNotificacoes --> Doador: exibirLista(não lidas destacadas) */}
      {lista.map((n) => (
        <button key={n.id} className={`card notificacao ${n.lida ? '' : 'nao-lida'}`} onClick={() => abrir(n)}
          style={{ width: '100%', textAlign: 'left', border: 'none', font: 'inherit', cursor: 'pointer' }}>
          <div className="entre">
            <strong>{n.lida ? 'Lida' : 'Nova'}</strong>
            <span className="meta">{formatarData(n.criadaEm)}</span>
          </div>
          <p style={{ marginTop: 6 }}>{n.mensagem}</p>
        </button>
      ))}
    </div>
  )
}
