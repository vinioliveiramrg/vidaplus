// =====================================================================
// VIEW | Tela Detalhe da Campanha   (@VCP Fronteira: TelaDetalheCampanha)
// @UC04 (abrir card)  @UC08 passo 3 (abrir pela notificação)
// @UC10 Encerrar Campanha — @SD10
// =====================================================================
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CampanhaController } from '../../controller/CampanhaController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { CampanhaCard } from '../components/CampanhaCard.jsx'
import { Alerta } from '../components/Alerta.jsx'
import { Carregando } from '../components/Carregando.jsx'
import { useCarregar } from '../useCarregar.js'

export default function CampanhaDetalhePage() {
  // @SD04 msg 13: Visitante -> TelaDetalheCampanha: abrirCampanha(id)
  const { id } = useParams()
  const { usuario } = useSessao()
  const [erros, setErros] = useState([])
  // @SD04 msg 14: TelaDetalheCampanha -> CampanhaController: detalhar(id)
  const { dados: item, carregando, recarregar } = useCarregar(() => CampanhaController.detalhar(id), [id, usuario?.id])

  if (carregando && !item) return <div className="pagina"><Carregando /></div>
  if (!item) return <div className="pagina"><div className="card vazio">Campanha não encontrada. <Link to="/campanhas">Voltar</Link></div></div>
  const { campanha } = item

  // @SD10 msg 1: Doador -> TelaDetalheCampanha: encerrarCampanha()
  async function encerrar() {
    // @SD10 msg 2: TelaDetalheCampanha --> Doador: pedirConfirmacao()
    if (!confirm('Encerrar esta campanha? Ela sairá do feed.')) return
    // @SD10 msg 3: TelaDetalheCampanha -> CampanhaController: encerrar(id, usuario)
    const r = await CampanhaController.encerrar(campanha.id, usuario)
    // @SD10 msg 9: TelaDetalheCampanha --> Doador: exibirErro()
    if (!r.ok) setErros(r.erros)
    // @SD10 msg 13: TelaDetalheCampanha | TelaPainelGestor --> Doador | Gestor: atualizarStatus()  (sai do feed)
    recarregar()
  }

  return (
    <div className="pagina pagina-estreita">
      <Link to="/campanhas" className="meta">← Voltar às campanhas</Link>
      <div className="grade-duas" style={{ marginTop: 14 }}>
      <CampanhaCard item={item} semBotao />
      <div className="card">
        <h2>Detalhes</h2>
        <p>{campanha.descricao}</p>
        <p><strong>Paciente:</strong> {campanha.paciente || '—'}</p>
        <p><strong>Destino:</strong> {campanha.hospital}</p>
        <p><strong>Status:</strong> <span className={`selo selo-${campanha.status}`}>{campanha.status}</span></p>
        <div className="linha" style={{ marginTop: 10 }}>
          <Link to="/hemocentros" className="botao botao-pequeno">Onde doar</Link>
          <Link to="/compatibilidade" className="botao botao-secundario botao-pequeno">Posso doar?</Link>
        </div>
        <Alerta mensagens={erros} />
        {item.podeEncerrar && (
          <button className="botao botao-secundario botao-largo" onClick={encerrar}>
            Encerrar campanha
          </button>
        )}
      </div>
      </div>
    </div>
  )
}
