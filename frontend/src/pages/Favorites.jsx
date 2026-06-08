import { useState, useEffect, useRef } from 'react'
import { favorites } from '../lib/api'

function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden">
      <div className="h-32 sm:h-36 skeleton" />
      <div className="p-4 sm:p-5 space-y-3 bg-surface/50"><div className="h-5 w-3/4 rounded bg-glass-border" /><div className="h-4 w-1/3 rounded bg-glass-border" /></div>
    </div>
  )
}

export default function Favorites({ onProductClick }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const ref = useRef(null)

  useEffect(() => {
    setLoading(true)
    favorites.list().then(setItems).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!ref.current || loading) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('animate-slideUp'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [loading])

  if (loading) return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex items-center gap-3 sm:gap-4"><div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl skeleton" /><div><div className="h-6 sm:h-7 w-36 sm:w-44 rounded skeleton mb-1" /><div className="h-4 w-20 sm:w-24 rounded skeleton" /></div></div>
      <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">{Array.from({length: 3}).map((_, i) => <SkeletonCard key={i} />)}</div>
    </div>
  )

  return (
    <div className="space-y-6 sm:space-y-7">
      <div className="flex items-center gap-3 sm:gap-4" ref={ref}>
        <div className="w-10 sm:w-14 h-10 sm:h-14 rounded-xl bg-gradient-to-br from-gold/20 via-amber-500/10 to-yellow-500/20 flex items-center justify-center border border-gold/10 shadow-lg shrink-0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-gold w-[18px] sm:w-[22px] h-[18px] sm:h-[22px]"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-primary bg-gradient-to-r from-gold to-amber-400 bg-clip-text text-transparent">Saved Products</h1>
          <p className="text-muted text-xs sm:text-sm">{items.length} product{items.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 sm:py-20 glass rounded-2xl border border-glass-border">
          <div className="text-5xl sm:text-6xl mb-5 opacity-20 animate-float">
            <svg className="inline-block w-14 sm:w-16 h-14 sm:h-16 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </div>
          <p className="text-primary text-lg font-medium">No saved products</p>
          <p className="text-muted text-sm mt-1">Save products to compare prices later</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <button key={p.id} onClick={() => onProductClick(p.id)}
              className="glass-card rounded-2xl text-left opacity-0 group relative overflow-hidden hover-lift hover-glint"
              style={{ animation: `slideUp 0.6s cubic-bezier(0.23,1,0.32,1) ${i*0.08}s both` }}>
              <div className="relative h-32 sm:h-36 overflow-hidden bg-surface2">
                <img
                  src={`https://picsum.photos/seed/${p.id || p.name?.replace(/\s/g, '') || Math.random()}/600/400`}
                  alt={p.name}
                  className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-base via-base/40 to-transparent" />
                {p.min_price != null && (
                  <span className="absolute top-3 right-3 px-2 sm:px-2.5 py-1 bg-green/15 text-green text-[11px] sm:text-xs font-black rounded-lg border border-green/20 backdrop-blur-md shadow-lg">${p.min_price.toFixed(2)}</span>
                )}
              </div>
              <div className="p-4 sm:p-5 relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-primary truncate group-hover:text-gold transition-colors duration-300">{p.name}</h3>
                </div>
                <span className="text-xs text-muted mt-2 block">{p.store_count} store{p.store_count !== 1 ? 's' : ''}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
