import { useState, useEffect, useRef, useCallback } from 'react'
import Login from './pages/Login'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import AddProduct from './pages/AddProduct'
import Favorites from './pages/Favorites'

function NeonParticles() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    let w = c.width = window.innerWidth
    let h = c.height = window.innerHeight
    const max = Math.min(80, Math.floor(w * 0.04))
    const colors = [180, 200, 220, 280, 300, 320, 340]
    const pts = Array.from({length: max}, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2.2 + 0.5, hue: colors[Math.floor(Math.random() * colors.length)],
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.01 + Math.random() * 0.02,
    }))
    let id
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        p.x += p.vx; p.y += p.vy
        p.pulse += p.pulseSpeed
        const alpha = 0.15 + Math.sin(p.pulse) * 0.1
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${p.hue}, 100%, 65%, ${alpha})`
        ctx.fill()
        for (let j = i + 1; j < pts.length; j++) {
          const dx = p.x - pts[j].x, dy = p.y - pts[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 150) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y)
            ctx.strokeStyle = `hsla(${p.hue}, 100%, 65%, ${(1 - dist / 150) * 0.08})`
            ctx.lineWidth = 0.5; ctx.stroke()
          }
        }
      }
      id = requestAnimationFrame(draw)
    }
    draw()
    const resize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight }
    window.addEventListener('resize', resize)
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className="fixed inset-0 pointer-events-none z-0" />
}

function FloatingOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden">
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-neon/5 blur-[120px] animate-float" />
      <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-magenta/5 blur-[120px] animate-float-reverse" />
      <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-violet/5 blur-[100px]" style={{ animation: 'orb-float 12s ease-in-out infinite' }} />
      <div className="absolute bottom-1/4 left-1/3 w-[350px] h-[350px] rounded-full bg-gold/5 blur-[100px]" style={{ animation: 'orb-float2 15s ease-in-out infinite' }} />
    </div>
  )
}

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]')
    if (!els.length) return
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('animate-slideUp')
          obs.unobserve(e.target)
        }
      })
    }, { threshold: 0.1 })
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])
}

function ThemeToggle({ theme, setTheme }) {
  return (
    <button onClick={() => {
      const next = theme === 'dark' ? 'light' : 'dark'
      setTheme(next)
      document.documentElement.setAttribute('data-theme', next)
      localStorage.setItem('theme', next)
    }}
      className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 border border-transparent hover:border-white/10 hover:bg-white/[0.03]"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
      {theme === 'dark' ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffd700" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00f5ff" strokeWidth="2" strokeLinecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
      )}
    </button>
  )
}

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [page, setPage] = useState('home')
  const [productId, setProductId] = useState(null)
  const [transitioning, setTransitioning] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [theme, setTheme] = useState(() => {
    const s = localStorage.getItem('theme')
    if (s) return s
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useScrollReveal()

  const nav = useCallback((p, id) => {
    setTransitioning(true)
    setMobileOpen(false)
    setTimeout(() => { setPage(p); if (id) setProductId(id); setTransitioning(false) }, 200)
  }, [])

  if (!user) return <><NeonParticles /><FloatingOrbs /><Login onLogin={(u) => { setUser(u); localStorage.setItem('user', JSON.stringify(u)) }} /></>

  const icons = {
    home: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>,
    add: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8m-4-4h8"/></svg>,
    fav: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  }

  const navItems = [
    { k: 'home', label: 'Home' },
    { k: 'add', label: 'Add' },
    { k: 'favorites', label: 'Saved' },
  ]

  return (
    <div className="min-h-screen aurora">
      <NeonParticles />
      <FloatingOrbs />
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-transparent dark:border-white/[0.04]">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 h-14 sm:h-16">
          <button onClick={() => nav('home')} className="flex items-center gap-2 group min-h-[44px]">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-neon via-magenta to-violet flex items-center justify-center font-extrabold text-xs sm:text-sm text-base shadow-2xl transition-all duration-500 group-hover:shadow-neon group-hover:scale-105 animate-breathe">$</div>
            <span className="text-base sm:text-lg font-extrabold tracking-tight bg-gradient-to-r from-neon to-magenta bg-clip-text text-transparent">PriceCompare</span>
          </button>

          <div className="flex items-center gap-1">
            <ThemeToggle theme={theme} setTheme={setTheme} />

            <div className="hide-desktop">
              <button onClick={() => setMobileOpen(!mobileOpen)}
                className="w-10 h-10 rounded-xl flex items-center justify-center border border-transparent hover:border-white/10 hover:bg-white/[0.03]"
                aria-label="Menu">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  {mobileOpen
                    ? <><path d="M18 6L6 18M6 6l12 12"/></>
                    : <><path d="M3 12h18M3 6h18M3 18h18"/></>}
                </svg>
              </button>
            </div>

            <div className="hide-mobile items-center gap-1">
              {navItems.map(item => (
                <button key={item.k} onClick={() => nav(item.k)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 min-h-[44px] ${
                    page === item.k
                      ? 'bg-neon/10 text-neon shadow-neon border border-neon/10'
                      : 'text-secondary hover:text-primary hover:bg-white/[0.03] hover:border-white/5 border border-transparent'
                  }`}>
                  {icons[item.k]}
                  <span>{item.label}</span>
                </button>
              ))}
              <div className="w-px h-5 bg-white/[0.04] mx-3" />
              <span className="text-sm text-muted hidden md:inline">{user}</span>
              <button onClick={() => { localStorage.clear(); setUser(null) }}
                className="ml-1 px-3 py-2 text-sm text-muted hover:text-rose transition-all rounded-lg hover:bg-rose/[0.06] border border-transparent hover:border-rose/10 min-h-[44px]">Exit</button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div className="show-mobile flex-col glass border-t border-white/[0.04] px-4 py-3 gap-1 animate-slideDown">
            {navItems.map(item => (
              <button key={item.k} onClick={() => nav(item.k)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all min-h-[44px] ${
                  page === item.k
                    ? 'bg-neon/10 text-neon border border-neon/10'
                    : 'text-secondary hover:text-primary hover:bg-white/[0.03] border border-transparent'
                }`}>
                {icons[item.k]}
                {item.label}
              </button>
            ))}
            <div className="border-t border-white/[0.04] my-2" />
            <div className="flex items-center justify-between px-1">
              <span className="text-sm text-muted">{user}</span>
              <button onClick={() => { localStorage.clear(); setUser(null) }}
                className="px-4 py-2 text-sm text-muted hover:text-rose transition-all rounded-lg hover:bg-rose/[0.06] min-h-[44px]">Exit</button>
            </div>
          </div>
        )}
      </nav>

      <div className={`transition-all duration-300 ${transitioning ? 'opacity-0 translate-y-6 scale-[0.97] blur-[2px]' : 'opacity-100 translate-y-0 scale-100 blur-0'}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-12">
          {page === 'home' && <Home onProductClick={(id) => nav('detail', id)} />}
          {page === 'detail' && <ProductDetail id={productId} onBack={() => nav('home')} />}
          {page === 'add' && <AddProduct onCreated={(id) => nav('detail', id)} />}
          {page === 'favorites' && <Favorites onProductClick={(id) => nav('detail', id)} />}
        </div>
      </div>
    </div>
  )
}
