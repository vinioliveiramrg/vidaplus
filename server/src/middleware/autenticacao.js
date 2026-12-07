// =====================================================================
// MIDDLEWARE | Autenticação e autorização (@ADR-005)
// Lê o JWT do cabeçalho "Authorization: Bearer <token>" e coloca o
// usuário em req.usuario. exigirPapel() faz o RBAC (DOADOR | HEMOCENTRO).
// =====================================================================
import { AuthController } from '../controller/AuthController.js'

async function lerUsuario(req) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ')
  if (tipo !== 'Bearer' || !token) return null
  const dados = AuthController.verificarToken(token)
  return dados ? AuthController.usuarioLogado(dados.sub) : null
}

// rota exige login
export async function exigirLogin(req, res, next) {
  req.usuario = await lerUsuario(req)
  if (!req.usuario) return res.status(401).json({ ok: false, erros: ['Sessão expirada. Faça login novamente.'] })
  next()
}

// rota pública que aproveita o usuário, se houver
export async function loginOpcional(req, _res, next) {
  req.usuario = await lerUsuario(req)
  next()
}

// RBAC: rota exige um papel específico
export const exigirPapel = (papel) => (req, res, next) => {
  if (req.usuario?.papel !== papel) return res.status(403).json({ ok: false, erros: ['Acesso não permitido para este perfil.'] })
  next()
}
