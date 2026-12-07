// =====================================================================
// VIEW | Tela Minha Compatibilidade   (@VCP Fronteira: TelaCompatibilidade)
// @UC03 Consultar Compatibilidade Sanguínea Dinâmica — @SD03
// =====================================================================
import { useState } from 'react'
import { CompatibilidadeController } from '../../controller/CompatibilidadeController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { useCarregar } from '../useCarregar.js'

export default function CompatibilidadePage() {
  const { usuario } = useSessao()
  // @SD03 msg 1: Visitante -> TelaCompatibilidade: abrir()
  // @SD03 msg 3: Visitante -> TelaCompatibilidade: selecionarTipo(tipo)
  const [tipoManual, setTipoManual] = useState('O-')
  // @SD03 msg 2: TelaCompatibilidade -> TelaCompatibilidade: usarTipoDoPerfil(usuario.tipoSanguineo)
  const tipo = usuario?.tipoSanguineo ?? tipoManual

  // @SD03 msg 4: TelaCompatibilidade -> CompatibilidadeController: consultar(tipo)
  const { doaPara = [], recebeDe = [] } = useCarregar(() => CompatibilidadeController.consultar(tipo), [tipo]).dados ?? {}

  return (
    <div className="pagina pagina-estreita">
      <div className="titulo-pagina"><h1>Minha compatibilidade</h1></div>
      <div className="card" style={{ textAlign: 'center' }}>
        <p className="meta">{usuario?.tipoSanguineo ? 'Seu tipo sanguíneo' : 'Escolha um tipo sanguíneo'}</p>
        {usuario?.tipoSanguineo ? (
          <div className="selo selo-tipo" style={{ fontSize: '2rem', padding: '8px 22px' }}>{tipo}</div>
        ) : (
          <select value={tipoManual} onChange={(e) => setTipoManual(e.target.value)}>
            {CompatibilidadeController.tipos.map((t) => <option key={t}>{t}</option>)}
          </select>
        )}
      </div>

      {/* @SD03 msg 8: TelaCompatibilidade --> Visitante: exibirGrade() */}
      <div className="grade-duas">
      <div className="card">
        <h2>Você pode DOAR para</h2>
        <div className="grade-tipos">
          {CompatibilidadeController.tipos.map((t) => (
            <div key={t} className={`tipo ${doaPara.includes(t) ? 'destaque' : ''}`}>{t}</div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Você pode RECEBER de</h2>
        <div className="grade-tipos">
          {CompatibilidadeController.tipos.map((t) => (
            <div key={t} className={`tipo ${recebeDe.includes(t) ? 'destaque-verde' : ''}`}>{t}</div>
          ))}
        </div>
      </div>
      </div>
    </div>
  )
}
