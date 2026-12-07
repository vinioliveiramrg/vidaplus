// =====================================================================
// VIEW | Tela Mapa de Hemocentros   (@VCP Fronteira: TelaHemocentros)
// @UC06 Localizar Hemocentros Próximos no Mapa — @SD06
// @RNF03 / @ADR-008 a lista textual aparece ANTES do mapa e do GPS
// Desktop: lista à esquerda e mapa à direita. Celular: mapa em cima, lista embaixo.
// =====================================================================
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { HemocentroController } from '../../controller/HemocentroController.js'
import { AuthController } from '../../controller/AuthController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { ErroMapaBoundary } from '../components/ErroMapaBoundary.jsx'
import { Icone } from '../components/Icone.jsx'
import { useCarregar } from '../useCarregar.js'

// lazy loading: o código do Leaflet só é baixado quando esta tela abre
// @SD06 msg 13: TelaHemocentros -> MapaHemocentros: carregarSobDemanda(hemocentros)
const MapaHemocentros = lazy(() => import('../components/MapaHemocentros.jsx'))

export default function HemocentrosPage() {
  const { usuario } = useSessao()
  // @SD06 msg 1: Visitante -> TelaHemocentros: abrirMapa()
  const [posicao, setPosicao] = useState(null)
  const [statusGps, setStatusGps] = useState('Solicitando sua localização...')
  // @SD06 msg 16: Visitante -> TelaHemocentros: filtrar(cidade)
  const [municipioId, setMunicipioId] = useState('')
  const municipios = useCarregar(() => AuthController.listarMunicipios()).dados ?? []

  useEffect(() => {
    // @SD06 msg 6: TelaHemocentros -> HemocentroController: obterPosicao()
    HemocentroController.obterPosicao()
      .then((p) => {
        // @SD06 msg 9: TelaHemocentros -> HemocentroController: listar(cidade, posicao)
        setPosicao(p)
        setStatusGps('')
      })
      // @SD06 msg 12: TelaHemocentros --> Visitante: avisarFiltrarPorCidade()
      .catch(() => setStatusGps('Localização não autorizada. Filtre por cidade.')) // A1
  }, [])

  // @SD06 msg 2: TelaHemocentros -> HemocentroController: listar(cidade, posicao = nula)
  // @SD06 msg 17: TelaHemocentros -> HemocentroController: listar(cidade, posicao)
  const { dados, carregando } = useCarregar(() => HemocentroController.listar({ municipioId, posicao }), [municipioId, posicao])
  const itens = dados ?? []

  return (
    <div className="pagina">
      <div className="titulo-pagina">
        <h1>Mapa de Hemocentros</h1>
        <p className="meta">Encontre o hemocentro mais próximo de você.</p>
      </div>

      <div className="grade-lados">
        <div>
          <div className="card">
            <div className="campo-busca">
              <Icone nome="busca" />
              <select value={municipioId} onChange={(e) => setMunicipioId(e.target.value)} style={{ paddingLeft: 40 }}>
                <option value="">Todas as cidades</option>
                {municipios.map((m) => <option key={m.id} value={m.id}>{m.rotulo}</option>)}
              </select>
            </div>
            {statusGps && <div className="alerta alerta-info" style={{ marginBottom: 0 }}>{statusGps}</div>}
          </div>

          {/* @SD06 msg 5: TelaHemocentros --> Visitante: exibirListaTextual()  (RNF03: não espera GPS nem mapa) */}
          {/* Fallback textual (RNF03): sempre visível */}
          <div className="lista-rolagem">
            {itens.length === 0 && <div className="card vazio">{carregando ? 'Carregando hemocentros...' : 'Nenhum hemocentro nesta cidade.'}</div>}
            {itens.map(({ hemocentro: h, municipio, distancia }) => (
              <div key={h.id} className="card hemo-card">
                <h3>{h.nome}</h3>
                <div className="info"><Icone nome="mapa" /> {h.endereco}, {municipio?.nome}</div>
                <div className="info"><Icone nome="relogio" /> {h.horarioFuncionamento}</div>
                <div className="entre" style={{ marginTop: 12 }}>
                  <strong style={{ color: 'var(--vermelho)', fontSize: '0.9rem' }}>
                    {distancia != null ? `${distancia.toFixed(1).replace('.', ',')} km` : ''}
                  </strong>
                  {/* @SD11 msg 1: Doador -> TelaHemocentros: agendar(hemocentroId)  (abre a TelaAgendamento) */}
                  {usuario?.papel !== 'HEMOCENTRO' && (
                    <Link to={`/agendar/${h.id}`} className="botao botao-secundario botao-pequeno">Agendar</Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card cartao-mapa coluna-mapa">
          <div className="cabecalho-mapa">
            <Icone nome="mapa" /> Mapa interativo — {itens.length} locais encontrados
          </div>
          <ErroMapaBoundary>
            <Suspense fallback={<div className="vazio">Carregando mapa...</div>}>
              {itens.length > 0 && <MapaHemocentros itens={itens} posicao={posicao} />}
            </Suspense>
          </ErroMapaBoundary>
        </div>
      </div>
    </div>
  )
}
