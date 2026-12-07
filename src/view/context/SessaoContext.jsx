// =====================================================================
// VIEW | Contexto de sessão — guarda o usuário logado para todas as telas.
// Não tem regra de negócio: só repassa chamadas ao AuthController.
// @UC01  @ADR-005 (o JWT fica no navegador e vai em cada requisição)
// =====================================================================
import { createContext, useContext, useEffect, useState } from 'react'
import { AuthController } from '../../controller/AuthController.js'

const SessaoContext = createContext(null)

export function SessaoProvider({ children }) {
  const [usuario, setUsuario] = useState(() => AuthController.usuarioLogado())

  useEffect(() => {
    // confere o token no servidor ao abrir o app
    AuthController.recarregarUsuario().then(setUsuario)
    const expirou = () => setUsuario(null)
    window.addEventListener('vidaplus:sessao-expirada', expirou)
    return () => window.removeEventListener('vidaplus:sessao-expirada', expirou)
  }, [])

  const valor = {
    usuario,
    entrar: (u) => setUsuario(u),
    sair: () => {
      // @SD01 msg 30: TelaPerfil -> AuthController: logout()
      AuthController.logout()
      setUsuario(null)
    },
    recarregar: async () => setUsuario(await AuthController.recarregarUsuario()),
  }

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>
}

export function useSessao() {
  return useContext(SessaoContext)
}
