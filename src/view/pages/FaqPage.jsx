// =====================================================================
// VIEW | Central de Educação   (@VCP Fronteira: TelaFAQ)
// @UC09 Consultar Central de Educação (FAQ) — @SD09
// =====================================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaqController } from '../../controller/FaqController.js'
import { Icone } from '../components/Icone.jsx'
import { Depoimentos } from '../components/Depoimentos.jsx'
import { useCarregar } from '../useCarregar.js'

const DESTAQUES = [
  ['coracao', 'O que comer antes', 'Refeição leve, sem gorduras nas 3 horas anteriores. Mantenha-se hidratado.'],
  ['triagem', 'Etapas da doação', 'Cadastro → Triagem → Doação → Lanche. Todo o processo leva cerca de 1 hora.'],
  ['pessoas', 'Quem pode doar', '16 a 69 anos, mais de 50 kg, bem descansado e sem sintomas de gripe.'],
]

export default function FaqPage() {
  // @SD09 msg 1: Visitante -> TelaFAQ: abrirEducacao()
  // @SD09 msg 7: Visitante -> TelaFAQ: buscar(termo)
  const [termo, setTermo] = useState('')
  // @SD09 msg 2: TelaFAQ -> FaqController: listarPorCategoria(termo = "")
  // @SD09 msg 8: TelaFAQ -> FaqController: listarPorCategoria(termo)
  const grupos = useCarregar(() => FaqController.listarPorCategoria(termo), [termo]).dados ?? {}
  const categorias = Object.keys(grupos)

  return (
    <div className="pagina pagina-estreita" style={{ maxWidth: 940 }}>
      <div className="titulo-pagina" style={{ textAlign: 'center' }}>
        <h1>Central de Educação</h1>
        <p className="meta">Tudo o que você precisa saber antes e depois de doar.</p>
      </div>

      <div className="grade-cards">
        {DESTAQUES.map(([icone, titulo, texto]) => (
          <div key={titulo} className="card info-card">
            <div className="icone-circulo"><Icone nome={icone} /></div>
            <h3>{titulo}</h3>
            <p className="meta">{texto}</p>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="entre" style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Perguntas Frequentes</h2>
          <Link to="/triagem" className="botao botao-secundario botao-pequeno">Fazer triagem</Link>
        </div>
        <div className="campo-busca" style={{ marginBottom: 16 }}>
          <Icone nome="busca" />
          <input placeholder="Buscar: tatuagem, jejum, intervalo..." value={termo} onChange={(e) => setTermo(e.target.value)} />
        </div>
        {/* @SD09 msg 9: TelaFAQ --> Visitante: exibirNadaEncontrado() */}
        {categorias.length === 0 && <div className="vazio">Nada encontrado para “{termo}”.</div>}
        {/* @SD09 msg 6: TelaFAQ --> Visitante: exibirCardsPerguntasEDepoimentos() */}
        {categorias.map((cat) => (
          <div key={cat} style={{ marginBottom: 12 }}>
            <p className="meta" style={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '0.78rem', letterSpacing: '0.04em' }}>{cat}</p>
            {/* @SD09 msg 10: Visitante -> TelaFAQ: expandirPergunta(id) */}
            {/* @SD09 msg 11: TelaFAQ --> Visitante: exibirResposta() */}
            {grupos[cat].map((a) => (
              <details key={a.id}>
                <summary>{a.pergunta}</summary>
                <p>{a.resposta}</p>
              </details>
            ))}
          </div>
        ))}
      </div>

      <Depoimentos />
    </div>
  )
}
