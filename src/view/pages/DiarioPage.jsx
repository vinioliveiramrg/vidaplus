// =====================================================================
// VIEW | Tela Diário de Doações   (@VCP Fronteira: TelaDiario)
// @UC07 Registrar Última Doação e Acompanhar Cronômetro — @SD07
// =====================================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DiarioController } from '../../controller/DiarioController.js'
import { AgendamentoController } from '../../controller/AgendamentoController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { Alerta } from '../components/Alerta.jsx'
import { formatarData } from '../formatar.js'
import { useCarregar } from '../useCarregar.js'

export default function DiarioPage() {
  const { usuario } = useSessao()
  // @SD07 msg 1: Doador -> TelaDiario: abrirDiario()
  const [data, setData] = useState('')
  const [erros, setErros] = useState([])

  const { dados, recarregar } = useCarregar(async () => ({
    // @SD07 msg 2: TelaDiario -> DiarioController: carregar()
    ...(await DiarioController.carregar()),
    agendamentos: await AgendamentoController.listarDoDoador(usuario.id),
  }), [usuario.id])
  // @ESTADO Aptidão do doador: sem cronômetro = SEM_REGISTRO; liberado = LIBERADO_PARA_DOAR; senão AGUARDANDO_INTERVALO
  const cronometro = dados?.cronometro ?? null
  const historico = dados?.historico ?? []
  const agendamentos = dados?.agendamentos ?? []

  // @SD07 msg 10: Doador -> TelaDiario: registrar(data)
  async function salvar(e) {
    e.preventDefault()
    // @SD07 msg 11: TelaDiario -> DiarioController: registrarDoacao(doador, data)
    const r = await DiarioController.registrarDoacao(usuario, data)
    // @SD07 msg 15: TelaDiario --> Doador: exibirErro()
    if (!r.ok) return setErros(r.erros) // A1: data futura
    setErros([])
    // @SD07 msg 17: TelaDiario -> DiarioController: carregar()  (recalcula o cronômetro)
    setData('')
    recarregar()
  }

  // @SD11 msg 15: Doador -> TelaDiario: cancelar(agendamentoId)
  async function cancelar(id) {
    // @SD11 msg 16: TelaDiario -> AgendamentoController: cancelar(agendamentoId)
    await AgendamentoController.cancelar(id) // @ESTADO AGENDADO -> CANCELADO
    recarregar()
  }

  const progresso = cronometro ? Math.round(((cronometro.intervalo - cronometro.diasRestantes) / cronometro.intervalo) * 100) : 0

  return (
    <div className="pagina pagina-estreita">
      <div className="titulo-pagina"><h1>Meu diário de doações</h1></div>
      <div className="grade-duas">
      <div className={`card cronometro ${cronometro?.liberado ? 'liberado' : ''}`}>
        {/* @SD07 msg 7: TelaDiario --> Doador: pedirPrimeiroRegistro() */}
        {/* @SD07 msg 8: TelaDiario --> Doador: exibirContador(diasRestantes, dataLiberacao) */}
        {/* @SD07 msg 9: TelaDiario --> Doador: exibirLiberadoParaDoar() */}
        {!cronometro ? (
          <p>Registre sua última doação para iniciar o cronômetro.</p>
        ) : cronometro.liberado ? (
          <>
            <div className="numero">✓</div>
            <h2>Liberado para doar!</h2>
            <Link to="/hemocentros" className="botao botao-pequeno">Agendar doação</Link>
          </>
        ) : (
          <>
            <div className="numero">{cronometro.diasRestantes}</div>
            <p>dias para poder doar de novo</p>
            <div className="barra"><div style={{ width: `${progresso}%` }} /></div>
            <p className="meta">
              Liberação em {new Date(cronometro.dataLiberacao).toLocaleDateString('pt-BR')} · intervalo de {cronometro.intervalo} dias
            </p>
          </>
        )}
      </div>

      <form className="card" onSubmit={salvar}>
        <h2>Registrar doação</h2>
        <label>Data da última doação</label>
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        <Alerta mensagens={erros} />
        <button className="botao botao-largo">Salvar data</button>
      </form>
      </div>
      <div style={{ height: 24 }} />

      {agendamentos.length > 0 && (
        <div className="card">
          <h2>Meus agendamentos</h2>
          {agendamentos.map(({ agendamento: a, hemocentro }) => (
            <div key={a.id} className="entre" style={{ padding: '8px 0', borderTop: '1px solid var(--borda)' }}>
              <div>
                <strong>{hemocentro}</strong>
                <p className="meta">{formatarData(a.data)} às {a.horario}</p>
              </div>
              <div className="linha">
                <span className={`selo selo-${a.status}`}>{a.status}</span>
                {a.status === 'AGENDADO' && (
                  <button className="botao botao-secundario botao-pequeno" onClick={() => cancelar(a.id)}>Cancelar</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h2>Histórico</h2>
        {historico.length === 0 && <p className="meta">Nenhuma doação registrada.</p>}
        {historico.map((h) => (
          <p key={h.id}>🩸 {formatarData(h.data)}</p>
        ))}
      </div>
    </div>
  )
}
