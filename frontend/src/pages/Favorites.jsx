import { useState, useEffect, useRef } from 'react'
import { favorites } from '../lib/api'

function SkeletonCard() {
  return <div className="rounded-2xl p-5 skeleton space-y-3"><div className="h-5 w-3/4 rounded bg-white/5" /><div className="h-4 w-1/3 rounded bg-white/5" /></div>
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
    <div className="space-y-6">
      <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl skeleton" /><div><div className="h-6 w-40 rounded skeleton mb-1" /><div className="h-4 w-24 rounded skeleton" /></div></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({length: 3}).map((_, i) => <SkeletonCard key={i} />)}</div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3" ref={ref}>
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold/20 to-amber-500/20 flex items-center justify-center text-lg border border-gold/10">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-gold"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Saved Products</h1>
          <p className="text-gray-500 text-sm">{items.length} product{items.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 glass rounded-2xl border border-white/5">
          <div className="text-5xl mb-4 opacity-30 animate-float">&#9734;</div>
          <p className="text-gray-400 text-lg">No saved products</p>
          <p className="text-gray-600 text-sm mt-1">Save products to compare prices later</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <button key={p.id} onClick={() => onProductClick(p.id)}
              className="glass-card rounded-2xl p-5 text-left opacity-0 group relative overflow-hidden hover-lift"
              style={{ animation: `slideUp 0.5s ease-out ${i*0.08}s both` }}>
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-gold/5 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-white truncate group-hover:text-neon transition-colors">{p.name}</h3>
                  {p.min_price != null && (
                    <span className="shrink-0 px-2.5 py-1 bg-green/10 text-green text-xs font-bold rounded-lg border border-green/20">${p.min_price.toFixed(2)}</span>
                  )}
                </div>
                <span className="text-xs text-gray-500 mt-2 block">{p.store_count} store{p.store_count !== 1 ? 's' : ''}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
