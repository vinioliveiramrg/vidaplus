// =====================================================================
// VIEW | Tela de Agendamento   (@VCP Fronteira: TelaAgendamento)
// @UC11 Agendar Doação — aberta pelo botão "Agendar" do mapa — @SD11
// =====================================================================
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { HemocentroController } from '../../controller/HemocentroController.js'
import { AgendamentoController } from '../../controller/AgendamentoController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { Alerta } from '../components/Alerta.jsx'
import { formatarData } from '../formatar.js'
import { useCarregar } from '../useCarregar.js'

// @SD11 msg 4: TelaAgendamento --> Doador: exibirHemocentroEHorarios()
const HORARIOS = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00']

export default function AgendamentoPage() {
  const { hemocentroId } = useParams()
  const { usuario } = useSessao()
  // @SD11 msg 2: TelaAgendamento -> HemocentroController: buscar(hemocentroId)
  const { dados: hemocentro, carregando } = useCarregar(() => HemocentroController.buscar(hemocentroId), [hemocentroId])
  const [data, setData] = useState('')
  const [horario, setHorario] = useState('')
  const [erros, setErros] = useState([])
  const [feito, setFeito] = useState(null)

  if (carregando && !hemocentro) return <div className="pagina"><div className="card vazio">Carregando...</div></div>
  if (!hemocentro) return <div className="pagina"><div className="card vazio">Hemocentro não encontrado.</div></div>

  // @SD11 msg 5: Doador -> TelaAgendamento: escolher(data, horario) e confirmar()
  async function confirmar(e) {
    e.preventDefault()
    // @SD11 msg 6: TelaAgendamento -> AgendamentoController: agendar(doador, hemocentroId, data, horario)
    const r = await AgendamentoController.agendar(usuario, hemocentroId, data, horario)
    // @SD11 msg 11: TelaAgendamento --> Doador: exibirErros()
    if (!r.ok) return setErros(r.erros)
    // @SD11 msg 14: TelaAgendamento --> Doador: exibirConfirmacao()
    setFeito(r.agendamento)
  }

  if (feito) {
    return (
      <div className="pagina pagina-form">
      <div className="card cronometro liberado">
        <div className="numero">✓</div>
        <h2>Doação agendada!</h2>
        <p>{hemocentro.nome}</p>
        <p className="meta">{formatarData(feito.data)} às {feito.horario}</p>
        <Link to="/diario" className="botao botao-largo">Ver no meu diário</Link>
      </div>
      </div>
    )
  }

  return (
    <div className="pagina pagina-form">
    <form className="card cartao-form" onSubmit={confirmar}>
      <Link to="/hemocentros" className="meta">← Voltar</Link>
      <h1 style={{ marginTop: 8 }}>Agendar doação</h1>
      <p><strong>{hemocentro.nome}</strong></p>
      <p className="meta">{hemocentro.endereco} · {hemocentro.horarioFuncionamento}</p>
      <label>Data</label>
      <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
      <label>Horário</label>
      <div className="chips" style={{ flexWrap: 'wrap' }}>
        {HORARIOS.map((h) => (
          <button type="button" key={h} className={`chip ${horario === h ? 'ativo' : ''}`} onClick={() => setHorario(h)}>{h}</button>
        ))}
      </div>
      <Alerta mensagens={erros} />
      <button className="botao botao-largo">Confirmar agendamento</button>
    </form>
    </div>
  )
}
