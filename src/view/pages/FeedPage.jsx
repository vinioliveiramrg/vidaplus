// =====================================================================
// VIEW | Tela Campanhas / Feed Social   (@VCP Fronteira: TelaFeed)
// @UC04 Visualizar e Filtrar Feed Social — @SD04
// =====================================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CampanhaController } from '../../controller/CampanhaController.js'
import { AuthController } from '../../controller/AuthController.js'
import { CompatibilidadeController } from '../../controller/CompatibilidadeController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { CampanhaCard } from '../components/CampanhaCard.jsx'
import { Icone } from '../components/Icone.jsx'
import { Carregando } from '../components/Carregando.jsx'
import { useCarregar } from '../useCarregar.js'

const SEM_FILTRO = { municipioId: '', tipoSanguineo: '', urgencia: '', compativel: false }

export default function FeedPage() {
  const { usuario } = useSessao()
  const doador = usuario?.papel === 'DOADOR'
  // @SD04 msg 1: Visitante -> TelaFeed: abrirCampanhas()
  const [filtros, setFiltros] = useState(SEM_FILTRO)
  const [aviso, setAviso] = useState('')
  const municipios = useCarregar(() => AuthController.listarMunicipios()).dados ?? []
  const alterar = (campo) => (e) => setFiltros({ ...filtros, [campo]: e.target.value })

  const compativelCom = filtros.compativel && doador ? usuario.tipoSanguineo : ''
  const { dados, carregando } = useCarregar(
    // @SD04 msg 2: TelaFeed -> CampanhaController: listarFeed(filtros)
    () => CampanhaController.listarFeed({ municipioId: filtros.municipioId, tipoSanguineo: filtros.tipoSanguineo, urgencia: filtros.urgencia, compativelCom }),
    [filtros.municipioId, filtros.tipoSanguineo, filtros.urgencia, compativelCom],
  )
  const itens = dados ?? []

  function alternarCompativel() {
    // A2: visitante aciona filtro de compatibilidade -> pede login
    // @SD04 msg 12: TelaFeed --> Visitante: pedirLogin()
    if (!doador) return setAviso('Entre como doador para filtrar campanhas compatíveis com você.')
    setFiltros({ ...filtros, compativel: !filtros.compativel })
  }

  return (
    <div className="pagina">
      <div className="entre titulo-pagina">
        <div>
          <h1>Campanhas de doação</h1>
          <p className="meta">{itens.length} campanha(s) encontrada(s)</p>
        </div>
        {usuario && (
          <Link to="/campanha/nova" className="botao botao-pequeno"><Icone nome="mais" /> Nova campanha</Link>
        )}
      </div>

      <div className="card barra-filtros">
        <select value={filtros.municipioId} onChange={alterar('municipioId')}>
          <option value="">Todas as cidades</option>
          {municipios.map((m) => <option key={m.id} value={m.id}>{m.rotulo}</option>)}
        </select>
        <select value={filtros.tipoSanguineo} onChange={alterar('tipoSanguineo')}>
          <option value="">Todos os tipos sanguíneos</option>
          {CompatibilidadeController.tipos.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select value={filtros.urgencia} onChange={alterar('urgencia')}>
          <option value="">Todas as urgências</option>
          <option value="CRITICA">Crítica</option>
          <option value="ALTA">Alta</option>
          <option value="NORMAL">Normal</option>
        </select>
        <button className={`chip ${filtros.compativel ? 'ativo' : ''}`} onClick={alternarCompativel} style={{ borderRadius: 12 }}>
          Compatíveis comigo
        </button>
      </div>
      {aviso && !doador && (
        <div className="alerta alerta-info">{aviso} <Link to="/login">Entrar</Link></div>
      )}

      {carregando && !dados ? (
        <Carregando texto="Carregando campanhas..." />
      ) : itens.length === 0 ? (
        // @SD04 msg 10: TelaFeed --> Visitante: exibirEstadoVazio(limparFiltros)
        // A1: nenhum resultado
        <div className="card vazio">
          <p>Nenhuma campanha encontrada para esses filtros.</p>
          <button className="botao botao-secundario botao-pequeno" onClick={() => setFiltros(SEM_FILTRO)}>Limpar filtros</button>
        </div>
      ) : (
        <div className="grade-cards">
          {itens.map((item) => <CampanhaCard key={item.campanha.id} item={item} />)}
        </div>
      )}
    </div>
  )
}
