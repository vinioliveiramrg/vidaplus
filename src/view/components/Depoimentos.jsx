// =====================================================================
// VIEW | Componente — depoimentos ilustrativos (Educação e Impacto)
// Conteúdo estático de apresentação, sem regra de negócio.
// São personagens FICTÍCIOS do protótipo acadêmico (está escrito na tela).
// =====================================================================

const DEPOIMENTOS = [
  ['Meu filho precisou de transfusão após um acidente. Hoje doamos em família, em gratidão a quem salvou a vida dele.', 'Ana B.', 'Mãe e doadora'],
  ['Comecei a doar aos 18 anos, numa campanha da escola. O cronômetro do app me lembra quando posso voltar.', 'Carlos E.', 'Doador frequente'],
  ['Como médica de UTI, vejo diariamente a diferença que um estoque saudável faz. Sangue não tem substituto.', 'Dra. Fernanda S.', 'Médica intensivista'],
]

export function Depoimentos({ titulo = 'Depoimentos de doadores' }) {
  return (
    <section style={{ marginTop: 32 }}>
      <div className="entre" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: '1.4rem', margin: 0 }}>{titulo}</h2>
        <span className="meta">Depoimentos ilustrativos (personagens fictícios)</span>
      </div>
      <div className="grade-cards">
        {DEPOIMENTOS.map(([texto, nome, papel]) => (
          <div key={nome} className="card depoimento">
            <p>“{texto}”</p>
            <div className="autor">
              <span className="avatar">{nome[0]}</span>
              <div><strong>{nome}</strong><small>{papel}</small></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
