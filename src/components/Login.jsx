import { useState } from 'react'
import { supabase } from '../supabase'
import Logo from './Logo'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('E-mail ou senha incorretos.')
      setLoading(false)
      return
    }
    onLogin(data.user)
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', padding: '2rem', background: '#F5F5F3'
    }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <Logo height={36} />
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 4, color: '#1a1a1a' }}>Prestação de Contas</h1>
        <p style={{ fontSize: 14, color: '#888', marginBottom: '2rem' }}>Acesso por grupo</p>

        <form onSubmit={handleLogin} style={{
          background: '#fff', border: '1px solid #e8e8e8', borderRadius: 10,
          padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: 14
        }}>
          <div>
            <label style={{ fontSize: 13, color: '#666', display: 'block', marginBottom: 6 }}>E-mail</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="grupo@exemplo.com"
              required
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14 }}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, color: '#666', display: 'block', marginBottom: 6 }}>Senha</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Senha do grupo"
              required
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14 }}
            />
          </div>
          {error && <p style={{ fontSize: 13, color: '#A32D2D' }}>{error}</p>}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '10px', background: '#CC0000', color: '#fff',
              border: 'none', borderRadius: 6, fontSize: 14, fontWeight: 500, cursor: 'pointer'
            }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <p style={{ fontSize: 11, color: '#bbb', textAlign: 'center', marginTop: 16 }}>
          Cada grupo acessa apenas seus próprios dados
        </p>
      </div>
    </div>
  )
}
