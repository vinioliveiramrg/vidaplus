// =====================================================================
// VIEW | Tela Início (landing page)   (@VCP Fronteira: TelaInicio)  — NOVA
// @UC12 Consultar Indicadores de Impacto (números do topo) — @SD12
// @UC04 campanhas em destaque e faixa de urgência — @SD04
// =====================================================================
import { Link } from 'react-router-dom'
import { ImpactoController } from '../../controller/ImpactoController.js'
import { CampanhaController } from '../../controller/CampanhaController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { CampanhaCard } from '../components/CampanhaCard.jsx'
import { Icone } from '../components/Icone.jsx'
import { useCarregar } from '../useCarregar.js'

const numero = (n) => n.toLocaleString('pt-BR')

const PASSOS = [
  ['perfil', 'Crie sua conta', 'Cadastre-se como doador com seu tipo sanguíneo e cidade.'],
  ['triagem', 'Faça a triagem', 'Descubra em 1 minuto se você está apto a doar hoje.'],
  ['mapa', 'Encontre um hemocentro', 'Veja os locais mais próximos e agende sua doação.'],
  ['coracao', 'Doe e acompanhe', 'Registre a doação e saiba quando poderá doar de novo.'],
]

export default function HomePage() {
  // @SD12 msg 1: Visitante -> TelaInicio: abrir()
  const { usuario } = useSessao()
  const { dados } = useCarregar(async () => ({
    // @SD12 msg 2: TelaInicio -> ImpactoController: obterIndicadores()
    ind: await ImpactoController.obterIndicadores(),
    // @SD12 msg 3: TelaInicio -> CampanhaController: listarFeed()  (faixa de urgentes e destaques — ver SD04)
    ativas: await CampanhaController.listarFeed(),
  }))
  const ind = dados?.ind ?? { doadores: 0, campanhasAtivas: 0, vidas: 0, hemocentros: 0 }
  const ativas = dados?.ativas ?? []
  // @SD12 msg 4: TelaInicio --> Visitante: exibirNumerosUrgentesEDestaques()
  const urgentes = ativas.filter(({ campanha }) => campanha.urgencia !== 'NORMAL').slice(0, 5)
  const destaques = ativas.slice(0, 3)

  return (
    <>
      <section className="hero">
        <div className="container hero-grade">
          <div>
            <span className="selo selo-escuro">Plataforma de Incentivo à Doação</span>
            <h1>Seu sangue pode salvar até <span>4 vidas</span></h1>
            <p>Conectamos doadores a hemocentros e campanhas de urgência em todo o Brasil. Simples, rápido e seguro.</p>
            <div className="linha">
              {usuario ? (
                <Link to="/triagem" className="botao"><Icone nome="triagem" /> Fazer triagem</Link>
              ) : (
                <Link to="/cadastro" className="botao"><Icone nome="coracao" /> Criar conta gratuita</Link>
              )}
              <Link to="/campanhas" className="botao botao-claro">Explorar campanhas</Link>
            </div>
          </div>
          <div className="estatisticas">
            <div className="estatistica"><Icone nome="pessoas" /><strong>{numero(ind.doadores)}</strong><span>Doadores cadastrados</span></div>
            <div className="estatistica"><Icone nome="pulso" /><strong>{numero(ind.campanhasAtivas)}</strong><span>Campanhas ativas</span></div>
            <div className="estatistica"><Icone nome="coracao" /><strong>{numero(ind.vidas)}</strong><span>Vidas impactadas</span></div>
            <div className="estatistica"><Icone nome="mapa" /><strong>{numero(ind.hemocentros)}</strong><span>Hemocentros parceiros</span></div>
          </div>
        </div>
      </section>

      {urgentes.length > 0 && (
        <div className="faixa-urgente">
          <div className="container linha">
            <strong><Icone nome="alerta" /> URGENTE:</strong>
            {urgentes.map(({ campanha, municipio }) => (
              <Link key={campanha.id} to={`/campanha/${campanha.id}`}>
                <Icone nome="gota" /> {campanha.tipoSanguineo} — {municipio?.nome}
              </Link>
            ))}
          </div>
        </div>
      )}

      <section className="secao">
        <div className="container">
          <div className="secao-titulo">
            <h2>Como funciona a plataforma</h2>
            <p className="meta">Do cadastro à doação em quatro passos.</p>
          </div>
          <div className="grade-cards grade-4">
            {PASSOS.map(([icone, titulo, texto], i) => (
              <div key={titulo} className="card passo">
                <div className="icone-circulo"><Icone nome={icone} /></div>
                <h3>{i + 1}. {titulo}</h3>
                <p className="meta">{texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="secao" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="entre" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: '1.6rem', margin: 0 }}>Campanhas em destaque</h2>
            <Link to="/campanhas" className="botao botao-secundario botao-pequeno">Ver todas <Icone nome="seta" /></Link>
          </div>
          <div className="grade-cards">
            {destaques.map((item) => <CampanhaCard key={item.campanha.id} item={item} resumido />)}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container">
          <h2>Pronto para salvar vidas?</h2>
          <p>Junte-se aos {numero(ind.doadores)} doadores cadastrados e ajude a manter os estoques dos hemocentros abastecidos.</p>
          <div className="linha">
            {usuario ? (
              <Link to="/hemocentros" className="botao botao-branco">Agendar doação</Link>
            ) : (
              <Link to="/cadastro" className="botao botao-branco">Criar conta gratuita</Link>
            )}
            <Link to={usuario ? '/campanhas' : '/login'} className="botao botao-claro">
              {usuario ? 'Ver campanhas' : 'Entrar na plataforma'}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
