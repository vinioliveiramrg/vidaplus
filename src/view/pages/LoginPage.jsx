// =====================================================================
// VIEW | Tela de Login   (@VCP Fronteira: TelaLogin)
// @UC01 Gerenciar Conta e Perfil — @SD01 (login)
// "Tipo de acesso": Doador ou Gestor (conta de Hemocentro)
// =====================================================================
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthController } from '../../controller/AuthController.js'
import { useSessao } from '../context/SessaoContext.jsx'
import { Alerta } from '../components/Alerta.jsx'
import { Icone } from '../components/Icone.jsx'

export default function LoginPage() {
  // @SD01 msg 14: Visitante -> TelaLogin: selecionarTipoAcesso(DOADOR | GESTOR)
  const [papel, setPapel] = useState('DOADOR')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState([])
  const { entrar } = useSessao()
  const navegar = useNavigate()
  const destino = useLocation().state?.de

  // @SD01 msg 15: Visitante -> TelaLogin: entrar(email, senha)
  async function enviar(e) {
    e.preventDefault()
    // @SD01 msg 16: TelaLogin -> AuthController: login(email, senha, tipoAcesso)
    const r = await AuthController.login(email, senha, papel)
    // @SD01 msg 20: TelaLogin --> Visitante: exibirErros()
    if (!r.ok) return setErros(r.erros)
    entrar(r.usuario)
    // @SD01 msg 23: TelaLogin --> Visitante: abrirAreaDoPerfil()
    navegar(destino ?? (r.usuario.papel === 'HEMOCENTRO' ? '/gestor' : '/'), { replace: true })
  }

  return (
    <div className="fundo-suave">
      <div className="pagina pagina-form">
        <form className="card cartao-form" onSubmit={enviar}>
          <div className="cabecalho-form">
            <div className="icone-circulo"><Icone nome="gota" preenchido /></div>
            <h1>Entrar na plataforma</h1>
            <p className="meta">Acesse sua conta para continuar</p>
          </div>

          <label>Tipo de acesso</label>
          <div className="alternador">
            <button type="button" className={papel === 'DOADOR' ? 'ativo' : ''} onClick={() => setPapel('DOADOR')}>
              <Icone nome="perfil" /> Doador
            </button>
            <button type="button" className={papel === 'HEMOCENTRO' ? 'ativo' : ''} onClick={() => setPapel('HEMOCENTRO')}>
              <Icone nome="painel" /> Gestor
            </button>
          </div>

          <label htmlFor="email">E-mail <span className="obrigatorio">*</span></label>
          <input id="email" type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="senha">Senha <span className="obrigatorio">*</span></label>
          <input id="senha" type="password" placeholder="••••••" value={senha} onChange={(e) => setSenha(e.target.value)} />

          <Alerta mensagens={erros} />
          <button className="botao botao-largo">Entrar</button>
          <p className="meta" style={{ textAlign: 'center', marginTop: 14 }}>
            Não tem conta? <Link to="/cadastro"><strong>Criar conta</strong></Link>
          </p>
          <div className="alerta alerta-info">
            <strong>Demonstração</strong> (senha 123456): Doador → lucas@vidaplus.com · Gestor → central@hemocentro.com
          </div>
        </form>
      </div>
    </div>
  )
}
