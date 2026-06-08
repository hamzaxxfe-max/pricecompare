import { useState } from 'react'
import { auth } from '../lib/api'

export default function Login({ onLogin }) {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const data = tab === 'login'
        ? await auth.login({ username: form.username, password: form.password })
        : await auth.register({ username: form.username, email: form.email, password: form.password })
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('user', JSON.stringify(data.username))
      onLogin(data.username)
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm animate-fadeIn">
        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-neon to-magenta flex items-center justify-center text-xl font-extrabold text-base shadow-2xl animate-glow-pulse">$</div>
          <h1 className="text-3xl font-bold text-white neon-text">PriceCompare</h1>
          <p className="text-gray-500 mt-2 text-sm">Compare. Save. Repeat.</p>
        </div>

        <div className="glass rounded-2xl p-1.5 mb-6 flex">
          {['login', 'register'].map(t => (
            <button key={t} onClick={() => { setTab(t); setError('') }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                tab === t ? 'bg-neon text-base shadow-lg shadow-neon/20' : 'text-gray-400 hover:text-white'
              }`}>
              {t === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1.5 ml-1">Username</label>
            <input className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" placeholder="Enter username" value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} required />
          </div>
          {tab === 'register' && (
            <div className="animate-fadeIn">
              <label className="block text-xs text-gray-500 mb-1.5 ml-1">Email</label>
              <input className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" type="email" placeholder="Enter email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required />
            </div>
          )}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5 ml-1">Password</label>
            <input className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" type="password" placeholder="Enter password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} required />
          </div>

          {error && <div className="bg-rose/10 border border-rose/20 rounded-xl px-4 py-3 text-rose text-sm flex items-center gap-2"><span>!</span> {error}</div>}

          <button type="submit" disabled={loading}
            className="w-full py-3.5 btn-glow rounded-xl disabled:opacity-50 text-sm">
            {loading
              ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4 31.4" strokeLinecap="round" /></svg> Processing...</span>
              : tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => setTab(tab === 'login' ? 'register' : 'login')} className="text-neon hover:underline">{tab === 'login' ? 'Register' : 'Sign In'}</button>
        </p>
      </div>
    </div>
  )
}
