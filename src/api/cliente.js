// =====================================================================
// CLIENTE HTTP | Comunicação do frontend com a API REST (@ADR-004)
// Envia o JWT (@ADR-005) e transforma respostas de erro em { ok:false, erros }.
// =====================================================================
const CHAVE_TOKEN = 'vidaplus-token'
const CHAVE_USUARIO = 'vidaplus-usuario'

export const Sessao = {
  token: () => localStorage.getItem(CHAVE_TOKEN),
  usuario: () => {
    try {
      return JSON.parse(localStorage.getItem(CHAVE_USUARIO))
    } catch {
      return null
    }
  },
  salvar(token, usuario) {
    if (token) localStorage.setItem(CHAVE_TOKEN, token)
    if (usuario) localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario))
  },
  limpar() {
    localStorage.removeItem(CHAVE_TOKEN)
    localStorage.removeItem(CHAVE_USUARIO)
  },
}

export async function api(metodo, caminho, corpo) {
  const token = Sessao.token()
  let resp
  try {
    resp = await fetch('/api' + caminho, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    })
  } catch {
    return { ok: false, erros: ['Não foi possível falar com o servidor. Ele está rodando?'] }
  }
  const dados = await resp.json().catch(() => ({}))
  if (resp.status === 401 && token) {
    Sessao.limpar()
    window.dispatchEvent(new Event('vidaplus:sessao-expirada'))
  }
  if (!resp.ok) return { ok: false, erros: dados.erros ?? [`Erro ${resp.status}`] }
  return dados
}

export const get = (caminho) => api('GET', caminho)
export const post = (caminho, corpo) => api('POST', caminho, corpo)
export const put = (caminho, corpo) => api('PUT', caminho, corpo)
export const patch = (caminho, corpo) => api('PATCH', caminho, corpo)

// monta ?a=1&b=2 ignorando valores vazios
export const qs = (params) => {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null))
  const s = p.toString()
  return s ? '?' + s : ''
}

// aviso local para o sino recontar as notificações
export const avisarNotificacoes = () => window.dispatchEvent(new Event('vidaplus:notificacoes'))
