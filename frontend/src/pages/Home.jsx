import { useState, useEffect, useCallback, useRef } from 'react'
import { products, stores } from '../lib/api'

function StatCard({ label, value, icon, delay }) {
  const [display, setDisplay] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const steps = 20
        let i = 0
        const timer = setInterval(() => {
          i++
          setDisplay(Math.min(Math.floor((value / steps) * i), value))
          if (i >= steps) clearInterval(timer)
        }, 40)
        obs.unobserve(e.target)
      }
    }, { threshold: 0.3 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [value])

  return (
    <div ref={ref} className="glass-card rounded-2xl p-5 animate-slideUp" style={{ animationDelay: `${delay}s` }}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon/20 to-magenta/20 flex items-center justify-center text-xl">{icon}</div>
        <div>
          <p className="text-3xl font-bold text-white">{display}</p>
          <p className="text-xs text-gray-500 mt-0.5">{label}</p>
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
      className="glass-card rounded-2xl p-5 text-left opacity-0 group relative overflow-hidden"
      style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-neon/5 to-transparent rounded-full blur-2xl group-hover:opacity-100 opacity-0 transition-opacity duration-500" />
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-white truncate group-hover:text-neon transition-colors duration-300">{p.name}</h3>
          {p.min_price != null && (
            <span className="shrink-0 px-2.5 py-1 bg-green/10 text-green text-xs font-bold rounded-lg border border-green/20">${p.min_price.toFixed(2)}</span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-3">
          {p.category && <span className="text-[11px] px-2 py-0.5 bg-white/5 text-gray-400 rounded-md">{p.category}</span>}
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <svg className="w-3.5 h-3.5 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18M3 10h18M3 7l9-4 9 4M3 10v11m18-11v11"/></svg>
            {p.store_count} {p.store_count === 1 ? 'store' : 'stores'}
          </span>
        </div>
        {p.description && <p className="text-xs text-gray-600 mt-3 line-clamp-2">{p.description}</p>}
      </div>
    </button>
  )
}

function SkeletonCard() {
  return <div className="rounded-2xl p-5 skeleton space-y-3"><div className="h-5 w-3/4 rounded bg-white/5" /><div className="h-4 w-1/3 rounded bg-white/5" /><div className="h-3 w-1/2 rounded bg-white/5" /></div>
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
    <div className="space-y-8">
      <div className="text-center py-10 animate-fadeIn">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon/5 border border-neon/10 text-neon text-xs font-medium mb-5">Live Price Tracking</div>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
          Find the{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon via-magenta to-gold animate-gradient">Best Price</span>
        </h1>
        <p className="text-gray-500 max-w-lg mx-auto text-sm">Compare prices across stores, track history, and save on every purchase</p>
      </div>

      <div className="grid grid-cols-3 gap-3" data-reveal>
        <StatCard label="Total Products" value={stats.products} icon="📦" delay={0} />
        <StatCard label="Stores" value={stats.stores} icon="🏪" delay={0.1} />
        <StatCard label="Categories" value={stats.categories} icon="🏷️" delay={0.2} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3" data-reveal>
        <div className="relative flex-1">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input className="w-full pl-11 pr-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="px-4 py-3 glass rounded-xl text-white focus:border-neon/30 transition-all" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="px-4 py-3 glass rounded-xl text-white focus:border-neon/30 transition-all" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="name">Name</option>
          <option value="price">Price</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({length: 6}).map((_, i) => <SkeletonCard key={i} />)
          : productList.length === 0
            ? <div className="col-span-full text-center py-20 glass rounded-2xl"><div className="text-5xl mb-4 opacity-30 animate-float">📦</div><p className="text-gray-400 text-lg">No products yet</p><p className="text-gray-600 text-sm mt-1">Be the first to add one!</p></div>
            : productList.map((p, i) => <ProductCard key={p.id} p={p} onClick={onProductClick} index={i} />)
        }
      </div>

      {storeList.length > 0 && (
        <div className="pt-6 border-t border-white/5 animate-fadeIn">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 font-medium">Tracked Stores</p>
          <div className="flex flex-wrap gap-2">
            {storeList.map((s, i) => (
              <span key={s.id} className="px-4 py-1.5 glass rounded-full text-xs text-gray-300 hover:border-neon/20 transition-all" style={{ animationDelay: `${i*0.05}s` }}>{s.name}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
