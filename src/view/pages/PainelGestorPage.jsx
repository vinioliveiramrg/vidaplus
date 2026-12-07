// =====================================================================
// VIEW | Painel do Gestor   (@VCP Fronteira: TelaPainelGestor)
// Perfil Gestor (Representante de Hemocentro):
//   @UC05 publicar campanha institucional  @UC10 encerrar campanha
//   @UC11 ver agendamentos e confirmar comparecimento (@ESTADO -> REALIZADO)
// =====================================================================
import { Link } from 'react-router-dom'
import { CampanhaController } from '../../controller/CampanhaController.js'
import { AgendamentoController } from '../../controller/AgendamentoController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { formatarData } from '../formatar.js'
import { useCarregar } from '../useCarregar.js'

export default function PainelGestorPage() {
  const { usuario } = useSessao()
  const { dados, recarregar } = useCarregar(async () => ({
    campanhas: await CampanhaController.listarDoAutor(usuario.id),
    agendamentos: await AgendamentoController.listarDoHemocentro(usuario.id),
  }), [usuario.id])
  const campanhas = dados?.campanhas ?? []
  const agendamentos = dados?.agendamentos ?? []
  const ativas = campanhas.filter((c) => c.campanha.status === 'ATIVA').length
  const pendentes = agendamentos.filter((a) => a.agendamento.status === 'AGENDADO').length

  // @SD11 msg 19: Gestor -> TelaPainelGestor: confirmar(agendamentoId)
  async function confirmar(id) {
    // @SD11 msg 20: TelaPainelGestor -> AgendamentoController: confirmarComparecimento(agendamentoId)
    await AgendamentoController.confirmarComparecimento(id)
    // @SD11 msg 24: TelaPainelGestor --> Gestor: exibirRealizado()
    recarregar()
  }

  // @SD10 msg 4: Gestor -> TelaPainelGestor: encerrar(id)
  async function encerrar(id) {
    // @SD10 msg 5: TelaPainelGestor -> CampanhaController: encerrar(id, usuario)
    await CampanhaController.encerrar(id, usuario)
    recarregar()
  }

  return (
    <div className="pagina">
      <h1>{usuario.nome}</h1>
      <p className="meta">{usuario.endereco} · {usuario.horarioFuncionamento}</p>

      <div className="grade-2" style={{ margin: '16px 0', maxWidth: 560 }}>
        <div className="card cronometro"><div className="numero" style={{ fontSize: '2rem' }}>{ativas}</div><p className="meta">campanhas ativas</p></div>
        <div className="card cronometro"><div className="numero" style={{ fontSize: '2rem' }}>{pendentes}</div><p className="meta">agendamentos pendentes</p></div>
      </div>

      <Link to="/campanha/nova" className="botao" style={{ marginBottom: 20 }}>Nova campanha institucional</Link>

      <div className="grade-duas">
      <div className="card">
        <h2>Agendamentos</h2>
        {agendamentos.length === 0 && <p className="meta">Nenhum agendamento.</p>}
        {agendamentos.map(({ agendamento: a, doador }) => (
          <div key={a.id} className="entre" style={{ padding: '8px 0', borderTop: '1px solid var(--borda)' }}>
            <div>
              <strong>{doador}</strong>
              <p className="meta">{formatarData(a.data)} às {a.horario}</p>
            </div>
            {a.status === 'AGENDADO' ? (
              <button className="botao botao-pequeno" onClick={() => confirmar(a.id)}>Confirmar</button>
            ) : (
              <span className={`selo selo-${a.status}`}>{a.status}</span>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Minhas campanhas</h2>
        {campanhas.map(({ campanha: c }) => (
          <div key={c.id} className="entre" style={{ padding: '8px 0', borderTop: '1px solid var(--borda)' }}>
            <div>
              <Link to={`/campanha/${c.id}`}><strong>{c.titulo}</strong></Link>
              <p className="meta">{c.tipoSanguineo} · até {formatarData(c.dataLimite)}</p>
            </div>
            <div className="linha">
              <span className={`selo selo-${c.status}`}>{c.status}</span>
              {c.status === 'ATIVA' && (
                <button className="botao botao-secundario botao-pequeno" onClick={() => encerrar(c.id)}>Encerrar</button>
              )}
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  )
}
