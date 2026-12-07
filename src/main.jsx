// =====================================================================
// Ponto de entrada do frontend: desenha o App na tela.
// (O Motor de Notificações — @ADR-009 — agora roda no servidor:
//  veja server/src/server.js)
// =====================================================================
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './view/styles/global.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA: permite "Adicionar à tela inicial" no celular (só no build de produção)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
