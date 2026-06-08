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
    const max = Math.min(60, Math.floor(w * 0.03))
    const pts = Array.from({length: max}, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.8 + 0.3, hue: Math.random() * 60 + 180,
    }))
    let id
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, 0.25)`
        ctx.fill()
        for (let j = i + 1; j < pts.length; j++) {
          const dx = p.x - pts[j].x, dy = p.y - pts[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y)
            ctx.strokeStyle = `hsla(${p.hue}, 100%, 60%, ${(1 - dist / 120) * 0.12})`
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

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [page, setPage] = useState('home')
  const [productId, setProductId] = useState(null)
  const [transitioning, setTransitioning] = useState(false)

  useScrollReveal()

  const nav = useCallback((p, id) => {
    setTransitioning(true)
    setTimeout(() => { setPage(p); if (id) setProductId(id); setTransitioning(false) }, 200)
  }, [])

  if (!user) return <><NeonParticles /><Login onLogin={(u) => { setUser(u); localStorage.setItem('user', JSON.stringify(u)) }} /></>

  const icons = {
    home: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>,
    add: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8m-4-4h8"/></svg>,
    fav: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  }

  return (
    <div className="min-h-screen bg-[#07070d]">
      <NeonParticles />
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
          <button onClick={() => nav('home')} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-neon to-magenta flex items-center justify-center font-extrabold text-sm text-base shadow-lg transition-all duration-300 group-hover:shadow-neon">$</div>
            <span className="text-lg font-bold text-white tracking-tight neon-text">PriceCompare</span>
          </button>
          <div className="flex items-center gap-1">
            {[{ k: 'home', label: 'Home' }, { k: 'add', label: 'Add' }, { k: 'favorites', label: 'Saved' }].map(item => (
              <button key={item.k} onClick={() => nav(item.k)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                  page === item.k ? 'bg-neon/10 text-neon shadow-neon' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}>
                {icons[item.k]}
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
            <div className="w-px h-5 bg-white/5 mx-3" />
            <span className="text-sm text-gray-500 hidden md:inline">{user}</span>
            <button onClick={() => { localStorage.clear(); setUser(null) }}
              className="ml-1 px-3 py-2 text-sm text-gray-500 hover:text-rose transition-colors rounded-lg hover:bg-rose/5">Exit</button>
          </div>
        </div>
      </nav>

      <div className={`transition-all duration-300 ${transitioning ? 'opacity-0 translate-y-4 scale-[0.98]' : 'opacity-100 translate-y-0 scale-100'}`}>
        <div className="max-w-6xl mx-auto px-6 pt-24 pb-12">
          {page === 'home' && <Home onProductClick={(id) => nav('detail', id)} />}
          {page === 'detail' && <ProductDetail id={productId} onBack={() => nav('home')} />}
          {page === 'add' && <AddProduct onCreated={(id) => nav('detail', id)} />}
          {page === 'favorites' && <Favorites onProductClick={(id) => nav('detail', id)} />}
        </div>
      </div>
    </div>
  )
}
