// =====================================================================
// VIEW | Tela Resultados e Impacto   (@VCP Fronteira: TelaImpacto)  — NOVA
// @UC12 Consultar Indicadores de Impacto — @SD12
// Todos os números vêm do ImpactoController (calculados sobre o Model).
// =====================================================================
import { ImpactoController } from '../../controller/ImpactoController.js'
import { GraficoBarras, GraficoPizza } from '../components/Graficos.jsx'
import { Depoimentos } from '../components/Depoimentos.jsx'
import { Icone } from '../components/Icone.jsx'
import { useCarregar } from '../useCarregar.js'

const numero = (n) => n.toLocaleString('pt-BR')

// @SD12 msg 5: Visitante -> TelaImpacto: abrirImpacto()
export default function ImpactoPage() {
  const { dados } = useCarregar(async () => ({
    // @SD12 msg 6: TelaImpacto -> ImpactoController: obterIndicadores()
    ind: await ImpactoController.obterIndicadores(),
    // @SD12 msg 10: TelaImpacto -> ImpactoController: doacoesPorRegiao()
    porRegiao: await ImpactoController.doacoesPorRegiao(),
    // @SD12 msg 12: TelaImpacto -> ImpactoController: distribuicaoTipos()
    porTipo: await ImpactoController.distribuicaoTipos(),
  }))
  const ind = dados?.ind ?? { doacoes: 0, vidas: 0, campanhasEncerradas: 0, campanhasComunitarias: 0 }
  const porRegiao = dados?.porRegiao ?? []
  const porTipo = dados?.porTipo ?? []

  // @SD12 msg 15: TelaImpacto --> Visitante: exibirMetricasEGraficos()
  const cards = [
    [numero(ind.doacoes), 'Doações registradas', 'no Diário de Doações', 'var(--vermelho)'],
    [numero(ind.vidas), 'Vidas estimadas salvas', 'estimativa (4 por doação)', 'var(--verde)'],
    [numero(ind.campanhasEncerradas), 'Campanhas bem-sucedidas', 'encerradas pelo autor', 'var(--azul)'],
    [numero(ind.campanhasComunitarias), 'Campanhas comunitárias', 'criadas por doadores', 'var(--roxo)'],
  ]

  return (
    <div className="pagina">
      <div className="titulo-pagina" style={{ textAlign: 'center' }}>
        <div className="icone-circulo" style={{ margin: '0 auto 14px' }}><Icone nome="grafico" /></div>
        <h1>Resultados e Impacto</h1>
        <p className="meta">Veja o impacto que a plataforma está gerando em todo o Brasil.</p>
      </div>

      <div className="grade-cards grade-4">
        {cards.map(([valor, titulo, sub, cor]) => (
          <div key={titulo} className="card indicador">
            <strong style={{ color: cor }}>{valor}</strong>
            <span>{titulo}</span>
            <small>{sub}</small>
          </div>
        ))}
      </div>

      <div className="grade-cards grade-lados-iguais" style={{ marginTop: 20 }}>
        <div className="card">
          <h2>Doações por região (UF)</h2>
          <GraficoBarras dados={porRegiao} />
        </div>
        <div className="card">
          <h2>Distribuição de doadores por tipo sanguíneo</h2>
          <GraficoPizza dados={porTipo} />
        </div>
      </div>

      <Depoimentos titulo="Agradecimentos e depoimentos" />
    </div>
  )
}
