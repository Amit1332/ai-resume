import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken]   = useState(() => localStorage.getItem('token') || null)
  const [email, setEmail]   = useState(() => localStorage.getItem('userEmail') || '')

  const login = (tok, userEmail) => {
    setToken(tok)
    setEmail(userEmail)
    localStorage.setItem('token', tok)
    localStorage.setItem('userEmail', userEmail)
  }

  const logout = () => {
    setToken(null)
    setEmail('')
    localStorage.removeItem('token')
    localStorage.removeItem('userEmail')
  }

  return (
    <AuthContext.Provider value={{ token, email, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)