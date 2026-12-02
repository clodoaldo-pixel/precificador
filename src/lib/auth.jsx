import { createContext, useContext, useState } from 'react'
import { api } from './api.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(() => api.isLoggedIn())
  const [email, setEmail] = useState(() => api.getEmail())

  async function login(email, senha) {
    const data = await api.login(email, senha)
    setLoggedIn(true)
    setEmail(data.email)
    return data
  }

  async function register(email, senha) {
    const data = await api.register(email, senha)
    setLoggedIn(true)
    setEmail(data.email)
    return data
  }

  async function logout() {
    await api.logout()
    setLoggedIn(false)
    setEmail('')
  }

  return (
    <AuthCtx.Provider value={{ loggedIn, email, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAuth() { return useContext(AuthCtx) }
