// =====================================================================
// VIEW | Componente — bloqueia telas que exigem login
// @ADR-005 RBAC: "papel" opcional limita a DOADOR ou HEMOCENTRO
// =====================================================================
import { Navigate, useLocation } from 'react-router-dom'
import { useSessao } from '../context/SessaoContext.jsx'

export function RotaProtegida({ papel, children }) {
  const { usuario } = useSessao()
  const local = useLocation()
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />
  if (papel && usuario.papel !== papel) return <Navigate to="/" replace />
  return children
}
