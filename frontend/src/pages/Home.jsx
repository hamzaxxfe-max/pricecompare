import { useState, useEffect, useCallback, useRef } from 'react'
import { products, stores } from '../lib/api'

function StatCard({ label, value, icon, delay }) {
  const [display, setDisplay] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const steps = 25
        let i = 0
        const timer = setInterval(() => {
          i++
          setDisplay(Math.min(Math.floor((value / steps) * i), value))
          if (i >= steps) clearInterval(timer)
        }, 35)
        obs.unobserve(e.target)
      }
    }, { threshold: 0.3 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [value])

  return (
    <div ref={ref} className="glass-card rounded-2xl p-4 sm:p-5 animate-slideUp" style={{ animationDelay: `${delay}s` }}>
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `linear-gradient(135deg, color-mix(in srgb, var(--color-neon), transparent 80%), color-mix(in srgb, var(--color-magenta), transparent 80%))` }}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-2xl sm:text-3xl font-black text-primary">{display}</p>
          <p className="text-[11px] text-muted mt-0.5 font-medium tracking-wide uppercase truncate">{label}</p>
        </div>
      </div>
    </div>
  )
}

function ProductCard({ p, onClick, index }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('animate-slideUp'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <button ref={ref} onClick={() => onClick(p.id)}
      className="glass-card rounded-2xl text-left opacity-0 group relative overflow-hidden hover-lift hover-glint"
      style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="relative h-36 sm:h-40 overflow-hidden bg-surface2">
        <img
          src={`https://picsum.photos/seed/${p.id || p.name?.replace(/\s/g, '') || Math.random()}/600/400`}
          alt={p.name}
          className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-base via-base/40 to-transparent" />
        {p.min_price != null && (
          <span className="absolute top-3 right-3 px-2.5 sm:px-3 py-1 bg-green/15 text-green text-[11px] sm:text-xs font-black rounded-lg border border-green/20 backdrop-blur-md shadow-lg">${p.min_price.toFixed(2)}</span>
        )}
      </div>
      <div className="p-4 sm:p-5 relative z-10">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-primary truncate group-hover:text-neon transition-colors duration-300">{p.name}</h3>
        </div>
        <div className="flex items-center gap-2 mt-2">
          {p.category && (
            <span className="text-[11px] px-2 py-0.5 bg-glass-border text-secondary rounded-md border border-glass-border font-medium">{p.category}</span>
          )}
          <span className="text-xs text-muted flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18M3 10h18M3 7l9-4 9 4M3 10v11m18-11v11"/></svg>
            {p.store_count} {p.store_count === 1 ? 'store' : 'stores'}
          </span>
        </div>
        {p.description && <p className="text-xs text-muted mt-3 line-clamp-2 leading-relaxed">{p.description}</p>}
      </div>
    </button>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden">
      <div className="h-36 sm:h-40 skeleton" />
      <div className="p-4 sm:p-5 space-y-3 bg-surface/50"><div className="h-5 w-3/4 rounded bg-glass-border" /><div className="h-4 w-1/3 rounded bg-glass-border" /><div className="h-3 w-1/2 rounded bg-glass-border" /></div>
    </div>
  )
}

export default function Home({ onProductClick }) {
  const [productList, setProductList] = useState([])
  const [storeList, setStoreList] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('name')
  const [categories, setCategories] = useState([])
  const [stats, setStats] = useState({ products: 0, stores: 0, categories: 0 })

  const fetch = useCallback(async () => {
    setLoading(true)
    try { setProductList(await products.list({ q: search, category, sort })) }
    catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [search, category, sort])

  useEffect(() => { fetch() }, [fetch])

  useEffect(() => {
    Promise.all([
      products.list().catch(() => []),
      stores.list().catch(() => []),
      products.categories().catch(() => []),
    ]).then(([prods, strs, cats]) => {
      setStoreList(strs); setCategories(cats)
      setStats({ products: prods.length, stores: strs.length, categories: cats.length })
    })
  }, [])

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="text-center py-10 sm:py-14 animate-fadeIn relative">
        <div className="absolute inset-0 bg-gradient-to-b from-neon/[0.02] to-transparent pointer-events-none rounded-3xl" />
        <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-neon/[0.04] border border-neon/[0.08] text-neon text-[11px] font-semibold mb-5 sm:mb-6 uppercase tracking-widest animate-fadeIn">Live Price Intelligence</div>
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-primary mb-4 sm:mb-5 leading-[1.1] tracking-tight">
          <span className="animate-gradient bg-clip-text text-transparent">Smart Prices</span>
          <br />
          <span className="text-2xl sm:text-4xl lg:text-5xl font-light text-secondary">Smarter Savings</span>
        </h1>
        <p className="text-muted max-w-lg mx-auto text-xs sm:text-sm leading-relaxed px-4">Compare prices across stores, track drops, and never overpay again</p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-4" data-reveal>
        <StatCard label="Products" value={stats.products} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00f5ff" strokeWidth="2" strokeLinecap="round"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>} delay={0} />
        <StatCard label="Stores" value={stats.stores} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffd700" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/><path d="M12 6v6l4 2"/></svg>} delay={0.1} />
        <StatCard label="Categories" value={stats.categories} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff00e5" strokeWidth="2" strokeLinecap="round"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>} delay={0.2} />
      </div>

      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3" data-reveal>
        <div className="relative flex-1">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input className="w-full pl-11 pr-4 py-3 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all text-sm border-glass-border min-h-[44px]" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="px-4 py-3 glass rounded-xl text-primary focus:border-neon/30 transition-all text-sm border-glass-border min-h-[44px]" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="px-4 py-3 glass rounded-xl text-primary focus:border-neon/30 transition-all text-sm border-glass-border min-h-[44px]" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="name">Name</option>
          <option value="price">Price (low)</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({length: 6}).map((_, i) => <SkeletonCard key={i} />)
          : productList.length === 0
            ? <div className="col-span-full text-center py-16 sm:py-20 glass rounded-2xl border border-glass-border"><div className="text-5xl sm:text-6xl mb-5 opacity-20 animate-float"><svg className="inline-block w-14 sm:w-16 h-14 sm:h-16 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg></div><p className="text-primary text-lg font-medium">No products yet</p><p className="text-muted text-sm mt-1">Be the first to add one!</p></div>
            : productList.map((p, i) => <ProductCard key={p.id} p={p} onClick={onProductClick} index={i} />)
        }
      </div>

      {storeList.length > 0 && (
        <div className="pt-6 sm:pt-8 border-t border-glass-border animate-fadeIn">
          <p className="text-[11px] text-muted uppercase tracking-[0.2em] mb-4 font-semibold">Tracked Stores</p>
          <div className="flex flex-wrap gap-2">
            {storeList.map((s, i) => (
              <span key={s.id} className="px-3 sm:px-4 py-1.5 glass rounded-full text-xs text-secondary hover:border-neon/20 hover:text-neon transition-all cursor-default border border-glass-border animate-fadeIn" style={{ animationDelay: `${i*0.05}s` }}>{s.name}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
