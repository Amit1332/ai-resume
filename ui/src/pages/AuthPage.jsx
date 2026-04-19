import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiLogin, apiSignup } from '../utils/api'
import styles from './AuthPage.module.css'

export default function AuthPage() {
  const { login } = useAuth()
  const [mode, setMode]       = useState('login')
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'signup') {
        await apiSignup(email, password)
        setMode('login')
        setError('')
        alert('Account created! Please sign in.')
      } else {
        const data = await apiLogin(email, password)
        login(data.token, email)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <LogoIcon />
          </div>
          <span className={styles.logoText}>ResumeAI</span>
        </div>

        <h1 className={styles.heading}>
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h1>
        <p className={styles.sub}>
          {mode === 'login'
            ? 'Sign in to continue your session'
            : 'Get started with your AI resume assistant'}
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Email address</label>
            <input
              className={styles.input}
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input
              className={styles.input}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button className={styles.btnPrimary} type="submit" disabled={loading}>
            {loading
              ? <span className={styles.spinner} />
              : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className={styles.divider}><span>or</span></div>

        <button
          className={styles.btnSecondary}
          onClick={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setError('') }}
        >
          {mode === 'login' ? 'Create a new account' : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  )
}

function LogoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
      <circle cx="9" cy="9" r="2.5" fill="white"/>
    </svg>
  )
}