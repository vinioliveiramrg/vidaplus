// =====================================================================
// VIEW | Componente — ícone de sino com contador de não lidas
// @UC08 passo 2 (contador)  — atualiza sozinho via observarAlteracoes()
// =====================================================================
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { NotificacaoController } from '../../controller/NotificacaoController.js'
import { Icone } from './Icone.jsx'

export function SinoNotificacoes({ usuarioId }) {
  const [naoLidas, setNaoLidas] = useState(0)

  useEffect(() => {
    let ativo = true
    // @SD08 msg 8: SinoNotificacoes -> NotificacaoController: contarNaoLidas(usuarioId)
    const atualizar = () => NotificacaoController.contarNaoLidas(usuarioId).then((n) => ativo && setNaoLidas(n))
    atualizar()
    // @SD08 msg 7: SinoNotificacoes -> SinoNotificacoes: observar()  (após cada ação e a cada 20 s)
    const parar = NotificacaoController.observarAlteracoes(atualizar)
    return () => {
      ativo = false
      parar()
    }
  }, [usuarioId])

  return (
    <Link to="/notificacoes" className="sino" aria-label={`${naoLidas} notificações não lidas`}>
      <Icone nome="sino" />
      {naoLidas > 0 && <span className="contador">{naoLidas}</span>}
    </Link>
  )
}
