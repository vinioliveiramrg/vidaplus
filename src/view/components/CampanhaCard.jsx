// =====================================================================
// VIEW | Componente — card de campanha (Início, Campanhas, Detalhe)
// @UC04 passo 1 (cards responsivos)  — selo "Comunitária"/"Institucional"
// =====================================================================
import { Link } from 'react-router-dom'
import { formatarData, ROTULO_URGENCIA } from '../formatar.js'
import { Icone } from './Icone.jsx'

// @SD04 msg 11: TelaFeed --> Visitante: exibirCards(selo Comunitária ou Institucional)
export function CampanhaCard({ item, resumido = false, semBotao = false }) {
  const { campanha: c, municipio } = item
  return (
    <div className="card campanha-card">
      <div className="entre">
        <div className="linha">
          <span className="tipo-quadrado">{c.tipoSanguineo}</span>
          <span className={`selo ${c.origem === 'COMUNITARIA' ? 'selo-comunitaria' : 'selo-institucional'}`}>
            {c.origem === 'COMUNITARIA' ? 'Comunitária' : 'Institucional'}
          </span>
        </div>
        <span className={`selo selo-${c.urgencia}`}>Urgência {ROTULO_URGENCIA[c.urgencia]}</span>
      </div>

      <h3>{c.titulo}</h3>
      <div className="info"><Icone nome="mapa" /> {municipio?.nome}, {municipio?.uf}</div>
      {!resumido && (
        <>
          <div className="info"><Icone nome="pulso" /> {c.hospital}</div>
          <div className="info"><Icone nome="calendario" /> até {formatarData(c.dataLimite)} · {c.quantidadeBolsas} bolsa(s)</div>
          {c.status !== 'ATIVA' && <div><span className={`selo selo-${c.status}`}>{c.status}</span></div>}
        </>
      )}

      {!semBotao && (
        <div className="rodape-card">
          <Link to={`/campanha/${c.id}`} className="botao botao-secundario botao-pequeno" style={{ width: '100%' }}>
            {resumido ? 'Ver campanha' : 'Ver mais'}
          </Link>
        </div>
      )}
    </div>
  )
}
