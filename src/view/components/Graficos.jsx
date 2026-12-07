// =====================================================================
// VIEW | Componentes — gráficos em SVG puro (sem biblioteca extra)
// Usados na tela de Impacto (@UC12). Escalam com a largura da tela.
// =====================================================================

const CORES = ['#c81e3a', '#ef4b63', '#13235b', '#1c64f2', '#d9480f', '#1f9d55', '#b8860b', '#7c3aed']

export function GraficoBarras({ dados }) {
  const L = 600, A = 280, esq = 40, base = 240, topo = 16
  const max = Math.max(...dados.map((d) => d.valor), 1)
  const passo = Math.ceil(max / 4)
  const escala = (v) => ((base - topo) * v) / (passo * 4)
  const larguraBarra = ((L - esq - 10) / dados.length) * 0.7
  const espaco = (L - esq - 10) / dados.length

  return (
    <div className="grafico">
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Doações por região">
        {[0, 1, 2, 3, 4].map((i) => {
          const y = base - escala(passo * i)
          return (
            <g key={i}>
              <line x1={esq} x2={L - 10} y1={y} y2={y} stroke="#eceef3" />
              <text x={esq - 8} y={y + 4} textAnchor="end" fontSize="12" fill="#687083">{passo * i}</text>
            </g>
          )
        })}
        <line x1={esq} x2={esq} y1={topo} y2={base} stroke="#c3c8d4" />
        {dados.map((d, i) => {
          const x = esq + i * espaco + (espaco - larguraBarra) / 2
          const h = escala(d.valor)
          return (
            <g key={d.rotulo}>
              <rect x={x} y={base - h} width={larguraBarra} height={h} rx="4" fill="#13235b">
                <title>{`${d.rotulo}: ${d.valor}`}</title>
              </rect>
              <text x={x + larguraBarra / 2} y={base - h - 6} textAnchor="middle" fontSize="12" fill="#1d2433" fontWeight="600">{d.valor}</text>
              <text x={x + larguraBarra / 2} y={base + 20} textAnchor="middle" fontSize="13" fill="#687083">{d.rotulo}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function GraficoPizza({ dados }) {
  const total = dados.reduce((s, d) => s + d.valor, 0) || 1
  const R = 100, C = 110
  // ângulo inicial de cada fatia = soma das fatias anteriores
  const inicios = dados.map((_, i) => dados.slice(0, i).reduce((s, d) => s + d.valor, 0))
  const fatias = dados.map((d, i) => {
    const a0 = -Math.PI / 2 + (inicios[i] / total) * Math.PI * 2
    const a1 = a0 + (d.valor / total) * Math.PI * 2
    const grande = a1 - a0 > Math.PI ? 1 : 0
    const p = (a) => `${C + R * Math.cos(a)} ${C + R * Math.sin(a)}`
    const caminho = dados.length === 1
      ? `M ${C - R} ${C} a ${R} ${R} 0 1 0 ${2 * R} 0 a ${R} ${R} 0 1 0 ${-2 * R} 0`
      : `M ${C} ${C} L ${p(a0)} A ${R} ${R} 0 ${grande} 1 ${p(a1)} Z`
    return { ...d, caminho, cor: CORES[i % CORES.length] }
  })

  return (
    <div className="grafico">
      <svg viewBox="0 0 220 220" style={{ maxWidth: 260, margin: '0 auto' }} role="img" aria-label="Distribuição por tipo sanguíneo">
        {fatias.map((f) => (
          <path key={f.rotulo} d={f.caminho} fill={f.cor} stroke="#fff" strokeWidth="1.5">
            <title>{`${f.rotulo}: ${f.valor} (${Math.round((f.valor / total) * 100)}%)`}</title>
          </path>
        ))}
      </svg>
      <div className="legenda">
        {fatias.map((f) => (
          <span key={f.rotulo}><i style={{ background: f.cor }} />{f.rotulo} · {Math.round((f.valor / total) * 100)}%</span>
        ))}
      </div>
    </div>
  )
}
