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
    <div className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-gradient-to-b from-neon/[0.02] via-transparent to-magenta/[0.02] pointer-events-none" />
      <div className="w-full max-w-sm animate-scaleIn">
        <div className="text-center mb-8 sm:mb-10">
          <div className="w-16 sm:w-20 h-16 sm:h-20 mx-auto mb-5 sm:mb-6 rounded-2xl bg-gradient-to-br from-neon via-magenta to-violet flex items-center justify-center text-xl sm:text-2xl font-black text-base shadow-2xl animate-glow-pulse">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#03030a" strokeWidth="2.5" strokeLinecap="round" className="w-7 sm:w-8 h-7 sm:h-8"><path d="M12 1v3m0 6V7m0 10v3m0-14l3 3m-3-3L9 6m0 12l3-3m-3 3L6 18m12-6h3M3 12h3m15.07-5.07l-2.12 2.12M5.05 19.95l2.12-2.12m12.73 2.12l-2.12-2.12M5.05 4.05l2.12 2.12"/></svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary bg-gradient-to-r from-neon to-magenta bg-clip-text text-transparent">PriceCompare</h1>
          <p className="text-muted mt-2 text-xs sm:text-sm font-light tracking-wide">Compare. Save. Repeat.</p>
        </div>

        <div className="glass rounded-2xl p-1 mb-5 sm:mb-6 flex border border-glass-border">
          {['login', 'register'].map(t => (
            <button key={t} onClick={() => { setTab(t); setError('') }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 min-h-[44px] ${
                tab === t
                  ? 'bg-gradient-to-r from-neon to-cyan-500 text-base shadow-lg shadow-neon/20 border border-neon/20'
                  : 'text-secondary hover:text-primary'
              }`}>
              {t === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3.5 sm:space-y-4">
          <div>
            <label className="block text-xs text-muted mb-1.5 ml-1 font-medium">Username</label>
            <input className="w-full px-4 py-3 sm:py-3.5 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" placeholder="Enter username" value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} required />
          </div>
          {tab === 'register' && (
            <div className="animate-slideDown">
              <label className="block text-xs text-muted mb-1.5 ml-1 font-medium">Email</label>
              <input className="w-full px-4 py-3 sm:py-3.5 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" type="email" placeholder="Enter email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required />
            </div>
          )}
          <div>
            <label className="block text-xs text-muted mb-1.5 ml-1 font-medium">Password</label>
            <input className="w-full px-4 py-3 sm:py-3.5 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" type="password" placeholder="Enter password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} required />
          </div>

          {error && <div className="bg-rose/[0.06] border border-rose/[0.12] rounded-xl px-4 py-3 text-rose text-sm flex items-center gap-2.5"><span className="w-5 h-5 rounded-full bg-rose/10 flex items-center justify-center text-xs font-bold shrink-0">!</span> {error}</div>}

          <button type="submit" disabled={loading}
            className="w-full py-3.5 btn-glow rounded-xl disabled:opacity-50 text-sm font-bold">
            {loading
              ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4 31.4" strokeLinecap="round" /></svg> Processing...</span>
              : tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-muted mt-6">
          {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => setTab(tab === 'login' ? 'register' : 'login')} className="text-neon hover:underline font-medium min-h-[44px]">{tab === 'login' ? 'Register' : 'Sign In'}</button>
        </p>
      </div>
    </div>
  )
}
