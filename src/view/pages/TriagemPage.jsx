// =====================================================================
// VIEW | Tela de Triagem Virtual   (@VCP Fronteira: TelaTriagem)
// @UC02 Realizar Triagem Virtual de Aptidão — @SD02
// @RNF02 As respostas ficam só no estado desta tela (useState) e somem
//        ao sair dela. Nada é salvo no banco.
// =====================================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TriagemController } from '../../controller/TriagemController.js'
import { useSessao } from '../context/SessaoContext.jsx'

const perguntasSimNao = [
  ['dormiuBem', 'Dormiu pelo menos 6 horas nas últimas 24h?'],
  ['alimentado', 'Está alimentado (não está em jejum)?'],
  ['sintomas', 'Está com gripe, resfriado ou febre?'],
  ['endoscopia', 'Fez endoscopia/colonoscopia ou recebeu transfusão nos últimos 4 meses?'],
  ['alcool', 'Ingeriu bebida alcoólica nas últimas 12 horas?'],
]

export default function TriagemPage() {
  const { usuario } = useSessao()
  const [r, setR] = useState({
    idade: '', peso: '', dormiuBem: 'sim', alimentado: 'sim', sintomas: 'nao',
    tatuagem: 'nao', endoscopia: 'nao', alcool: 'nao', gestacao: 'nao',
  })
  // @SD02 msg 1: Visitante -> TelaTriagem: abrirTriagem()
  const [resultado, setResultado] = useState(null)
  const alterar = (campo) => (e) => setR({ ...r, [campo]: e.target.value })

  // @SD02 msg 2: Visitante -> TelaTriagem: responder(respostas) e verificarAptidao()
  async function verificar(e) {
    e.preventDefault()
    // @SD02 msg 3: TelaTriagem -> TriagemController: avaliar(respostas)
    setResultado(await TriagemController.avaliar(r))
  }

  if (resultado) {
    return (
      <div className="pagina pagina-estreita" style={{ maxWidth: 640 }}>
        <div className={`card cronometro ${resultado.apto ? 'liberado' : ''}`}>
          <div className="numero" style={{ fontSize: '2rem' }}>{resultado.status}</div>
          <p className="meta">Resultado orientativo: não substitui a triagem clínica no hemocentro (RN06).</p>
        </div>
        {/* @SD02 msg 9: TelaTriagem --> Visitante: exibirInaptoTemporariamente(motivos, prazos) */}
        {resultado.impedimentos.map((i) => (
          <div key={i.motivo} className="alerta alerta-erro">
            <strong>{i.motivo}</strong><br />{i.prazo}
          </div>
        ))}
        {/* @SD02 msg 8: TelaTriagem --> Visitante: exibirApto(linkMapa) */}
        {resultado.apto && (
          <Link to="/hemocentros" className="botao botao-largo">Encontrar hemocentro próximo</Link>
        )}
        <button className="botao botao-secundario botao-largo" onClick={() => setResultado(null)}>Refazer triagem</button>
      </div>
    )
  }

  return (
    <div className="pagina pagina-estreita" style={{ maxWidth: 700 }}>
    <form className="card cartao-form" onSubmit={verificar}>
      <h1>Triagem virtual</h1>
      <p className="meta">Leva menos de 1 minuto. Suas respostas não são salvas.</p>
      <div className="grade-2">
        <div><label>Idade</label><input type="number" required value={r.idade} onChange={alterar('idade')} /></div>
        <div><label>Peso (kg)</label><input type="number" required value={r.peso} onChange={alterar('peso')} /></div>
      </div>
      {perguntasSimNao.map(([campo, texto]) => (
        <div key={campo}>
          <label>{texto}</label>
          <select value={r[campo]} onChange={alterar(campo)}>
            <option value="sim">Sim</option>
            <option value="nao">Não</option>
          </select>
        </div>
      ))}
      <label>Fez tatuagem, piercing ou procedimento estético recentemente?</label>
      <select value={r.tatuagem} onChange={alterar('tatuagem')}>
        <option value="nao">Não (ou há mais de 4 meses)</option>
        <option value="seguro">Sim, há menos de 7 dias, em local regularizado</option>
        <option value="semComprovacao">Sim, há menos de 4 meses, sem comprovação sanitária</option>
      </select>
      {usuario?.sexo !== 'MASCULINO' && (
        <>
          <label>Gestação ou lactação</label>
          <select value={r.gestacao} onChange={alterar('gestacao')}>
            <option value="nao">Não se aplica</option>
            <option value="gestante">Estou gestante</option>
            <option value="lactante">Estou amamentando</option>
          </select>
        </>
      )}
      <button className="botao botao-largo">Verificar aptidão</button>
    </form>
    </div>
  )
}
