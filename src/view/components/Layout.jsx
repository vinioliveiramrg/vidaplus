// =====================================================================
// VIEW | Componente — moldura de todas as telas (responsiva)
// Desktop (>= 900px): barra de navegação no topo + rodapé.
// Celular: logo + sino + menu sanduíche no topo e navegação inferior.
// A navegação muda conforme o perfil: Visitante, Doador ou Gestor (Hemocentro).
// =====================================================================
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useSessao } from '../context/SessaoContext.jsx'
import { SinoNotificacoes } from './SinoNotificacoes.jsx'
import { Icone } from './Icone.jsx'

const LINKS = [
  { para: '/', rotulo: 'Início' },
  { para: '/campanhas', rotulo: 'Campanhas' },
  { para: '/hemocentros', rotulo: 'Mapa' },
  { para: '/faq', rotulo: 'Educação' },
  { para: '/impacto', rotulo: 'Impacto' },
]

export function Layout() {
  const { usuario, sair } = useSessao()
  const [menuAberto, setMenuAberto] = useState(false)
  const navegar = useNavigate()
  const { pathname } = useLocation()
  const gestor = usuario?.papel === 'HEMOCENTRO'
  useEffect(() => {
    window.scrollTo(0, 0) // cada tela abre no topo
  }, [pathname])
  const areaPessoal = gestor ? { para: '/gestor', rotulo: 'Painel do gestor', icone: 'painel' } : { para: '/diario', rotulo: 'Meu diário', icone: 'diario' }
  const iniciais = usuario?.nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

  const navInferior = [
    { para: '/', nome: 'inicio', rotulo: 'Início' },
    { para: '/campanhas', nome: 'coracao', rotulo: 'Campanhas' },
    { para: '/hemocentros', nome: 'mapa', rotulo: 'Mapa' },
    usuario ? { para: areaPessoal.para, nome: areaPessoal.icone, rotulo: gestor ? 'Painel' : 'Diário' } : { para: '/triagem', nome: 'triagem', rotulo: 'Triagem' },
    { para: usuario ? '/perfil' : '/login', nome: 'perfil', rotulo: usuario ? 'Perfil' : 'Entrar' },
  ]

  function fazerLogout() {
    sair()
    setMenuAberto(false)
    navegar('/')
  }

  return (
    <div className="app">
      <header className="topo">
        <div className="container topo-inner">
          <Link to="/" className="logo" onClick={() => setMenuAberto(false)}>
            <Icone nome="gota" preenchido />
            VidaPlus
          </Link>

          <nav className="links-topo">
            {LINKS.map((l) => (
              <NavLink key={l.para} to={l.para} end={l.para === '/'}>{l.rotulo}</NavLink>
            ))}
          </nav>

          <div className="acoes-topo">
            {usuario && <SinoNotificacoes usuarioId={usuario.id} />}
            <div className="acoes-desktop">
              {usuario ? (
                <>
                  <Link to={areaPessoal.para} className="link-entrar">{areaPessoal.rotulo}</Link>
                  <Link to="/campanha/nova" className="botao botao-pequeno"><Icone nome="mais" /> Campanha</Link>
                  <Link to="/perfil" className="avatar" title="Meu perfil">{iniciais}</Link>
                </>
              ) : (
                <>
                  <Link to="/login" className="link-entrar">Entrar</Link>
                  <Link to="/cadastro" className="botao botao-pequeno">Criar conta</Link>
                </>
              )}
            </div>
            <button className="botao-icone so-celular" aria-label="Abrir menu" onClick={() => setMenuAberto(!menuAberto)}>
              <Icone nome={menuAberto ? 'fechar' : 'menu'} />
            </button>
          </div>
        </div>

        {menuAberto && (
          <nav className="menu-mobile so-celular" onClick={() => setMenuAberto(false)}>
            {LINKS.map((l) => (
              <NavLink key={l.para} to={l.para} end={l.para === '/'}>{l.rotulo}</NavLink>
            ))}
            <NavLink to="/triagem">Triagem virtual</NavLink>
            <NavLink to="/compatibilidade">Compatibilidade</NavLink>
            {usuario ? (
              <>
                <NavLink to={areaPessoal.para}>{areaPessoal.rotulo}</NavLink>
                <NavLink to="/notificacoes">Notificações</NavLink>
                <NavLink to="/campanha/nova">Nova campanha</NavLink>
                <NavLink to="/perfil">Meu perfil</NavLink>
                <button className="item" onClick={fazerLogout}>Sair</button>
              </>
            ) : (
              <div className="botoes">
                <Link to="/login" className="botao botao-secundario botao-pequeno">Entrar</Link>
                <Link to="/cadastro" className="botao botao-pequeno">Criar conta</Link>
              </div>
            )}
          </nav>
        )}
      </header>

      <main className="principal" key={pathname}>
        <Outlet />
      </main>

      <footer className="rodape">
        <div className="container">
          <div className="rodape-grade">
            <div>
              <div className="logo"><Icone nome="gota" preenchido /> VidaPlus</div>
              <p>Conectando doadores a quem mais precisa, salvando vidas em todo o Brasil.</p>
            </div>
            <div>
              <h3>Navegação</h3>
              <Link to="/campanhas">Campanhas</Link>
              <Link to="/hemocentros">Mapa</Link>
              <Link to="/faq">Educação</Link>
              <Link to="/impacto">Impacto</Link>
            </div>
            <div>
              <h3>Plataforma</h3>
              {usuario ? <Link to="/perfil">Meu perfil</Link> : <Link to="/login">Entrar</Link>}
              {usuario ? <Link to={areaPessoal.para}>{areaPessoal.rotulo}</Link> : <Link to="/cadastro">Criar conta</Link>}
              <Link to="/triagem">Triagem virtual</Link>
              <Link to="/compatibilidade">Compatibilidade</Link>
            </div>
          </div>
          <div className="rodape-copy">
            © 2026 VidaPlus — Projeto acadêmico de Modelagem e Projeto de Sistemas. Dados simulados para fins de demonstração.
          </div>
        </div>
      </footer>

      <nav className="nav-inferior">
        {navInferior.map((i) => (
          <NavLink key={i.para} to={i.para} end={i.para === '/'}>
            <Icone nome={i.nome} />
            {i.rotulo}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
