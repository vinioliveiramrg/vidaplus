// =====================================================================
// VIEW | Rotas da aplicação (uma rota por tela / caso de uso)
// =====================================================================
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { SessaoProvider } from './view/context/SessaoContext.jsx'
import { Layout } from './view/components/Layout.jsx'
import { RotaProtegida } from './view/components/RotaProtegida.jsx'
import LoginPage from './view/pages/LoginPage.jsx'
import CadastroPage from './view/pages/CadastroPage.jsx'
import PerfilPage from './view/pages/PerfilPage.jsx'
import FeedPage from './view/pages/FeedPage.jsx'
import CampanhaDetalhePage from './view/pages/CampanhaDetalhePage.jsx'
import NovaCampanhaPage from './view/pages/NovaCampanhaPage.jsx'
import NotificacoesPage from './view/pages/NotificacoesPage.jsx'
import TriagemPage from './view/pages/TriagemPage.jsx'
import CompatibilidadePage from './view/pages/CompatibilidadePage.jsx'
import DiarioPage from './view/pages/DiarioPage.jsx'
import HemocentrosPage from './view/pages/HemocentrosPage.jsx'
import AgendamentoPage from './view/pages/AgendamentoPage.jsx'
import PainelGestorPage from './view/pages/PainelGestorPage.jsx'
import FaqPage from './view/pages/FaqPage.jsx'
import HomePage from './view/pages/HomePage.jsx'
import ImpactoPage from './view/pages/ImpactoPage.jsx'

export default function App() {
  return (
    <SessaoProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* UC01 */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/cadastro" element={<CadastroPage />} />
            <Route path="/perfil" element={<RotaProtegida><PerfilPage /></RotaProtegida>} />
            {/* UC04, UC05, UC10 */}
            <Route path="/" element={<HomePage />} />
            <Route path="/campanhas" element={<FeedPage />} />
            <Route path="/campanha/nova" element={<RotaProtegida><NovaCampanhaPage /></RotaProtegida>} />
            <Route path="/campanha/:id" element={<CampanhaDetalhePage />} />
            {/* UC08 */}
            <Route path="/notificacoes" element={<RotaProtegida><NotificacoesPage /></RotaProtegida>} />
            {/* UC02, UC03, UC07 */}
            <Route path="/triagem" element={<TriagemPage />} />
            <Route path="/compatibilidade" element={<CompatibilidadePage />} />
            <Route path="/diario" element={<RotaProtegida papel="DOADOR"><DiarioPage /></RotaProtegida>} />
            {/* UC06, UC11 */}
            <Route path="/hemocentros" element={<HemocentrosPage />} />
            <Route path="/agendar/:hemocentroId" element={<RotaProtegida papel="DOADOR"><AgendamentoPage /></RotaProtegida>} />
            <Route path="/gestor" element={<RotaProtegida papel="HEMOCENTRO"><PainelGestorPage /></RotaProtegida>} />
            {/* UC09 */}
            <Route path="/faq" element={<FaqPage />} />
            {/* UC12 (novo) */}
            <Route path="/impacto" element={<ImpactoPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SessaoProvider>
  )
}
