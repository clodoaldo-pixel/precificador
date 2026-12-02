const IS_DEV = import.meta.env.DEV
const IS_ELECTRON = !!window.electronAPI

function lsKey(modulo, chave) { return `pf_${modulo}_${chave}` }
function getToken() { return localStorage.getItem('pf_token') }

async function apiFetch(path, opts = {}) {
  const token = getToken()
  const res = await fetch('/api' + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  async login(email, senha) {
    if (IS_ELECTRON || IS_DEV) {
      localStorage.setItem('pf_token', 'local-token')
      localStorage.setItem('pf_email', email || 'local')
      return { token: 'local-token', email: email || 'local' }
    }
    const data = await apiFetch('/auth/login', {
      method: 'POST', body: JSON.stringify({ email, senha }),
    })
    localStorage.setItem('pf_token', data.token)
    localStorage.setItem('pf_email', data.email)
    return data
  },

  async register(email, senha) {
    if (IS_ELECTRON || IS_DEV) {
      localStorage.setItem('pf_token', 'local-token')
      localStorage.setItem('pf_email', email || 'local')
      return { token: 'local-token', email: email || 'local' }
    }
    const data = await apiFetch('/auth/register', {
      method: 'POST', body: JSON.stringify({ email, senha }),
    })
    localStorage.setItem('pf_token', data.token)
    localStorage.setItem('pf_email', data.email)
    return data
  },

  async logout() {
    if (!IS_DEV && !IS_ELECTRON) {
      await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {})
    }
    localStorage.removeItem('pf_token')
    localStorage.removeItem('pf_email')
  },

  isLoggedIn() {
    if (IS_ELECTRON) return true
    return !!getToken()
  },

  getEmail() {
    if (IS_ELECTRON) return 'Offline'
    return localStorage.getItem('pf_email') || ''
  },

  async getDados(modulo, chave) {
    if (IS_ELECTRON) {
      return window.electronAPI.getDados(modulo, chave)
    }
    if (IS_DEV) {
      try { return JSON.parse(localStorage.getItem(lsKey(modulo, chave)) || 'null') } catch { return null }
    }
    return apiFetch(`/dados/${modulo}/${chave}`).catch(() => null)
  },

  async setDados(modulo, chave, valor) {
    if (IS_ELECTRON) {
      return window.electronAPI.setDados(modulo, chave, valor)
    }
    if (IS_DEV) {
      try { localStorage.setItem(lsKey(modulo, chave), JSON.stringify(valor)) } catch {}
      return
    }
    apiFetch(`/dados/${modulo}/${chave}`, {
      method: 'PUT', body: JSON.stringify(valor),
    }).catch(console.warn)
  },
}
