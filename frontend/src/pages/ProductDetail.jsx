import { useState, useEffect, useRef } from 'react'
import { products, favorites } from '../lib/api'

function PriceBar({ price, max, i }) {
  const h = (price / max) * 100
  return (
    <div className="flex-1 flex flex-col items-center gap-1 group relative">
      <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-all bg-white/10 backdrop-blur px-2 py-1 rounded text-xs text-white whitespace-nowrap shadow">${price.toFixed(2)}</div>
      <div
        className="w-full rounded-t-lg bg-gradient-to-t from-neon/40 to-magenta/20 transition-all duration-300 hover:from-neon/60 hover:to-magenta/40 cursor-pointer"
        style={{ height: `${h}%`, animation: `bar-rise 0.6s ease-out ${i*0.06}s both`, transformOrigin: 'bottom' }}
      />
    </div>
  )
}

export default function ProductDetail({ id, onBack }) {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isFav, setIsFav] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    setLoading(true)
    products.get(id).then(async (data) => {
      setProduct(data)
      try { const favs = await favorites.list(); setIsFav(favs.some(f => f.id === id)) } catch {}
    }).catch(() => onBack()).finally(() => setLoading(false))
  }, [id, onBack])

  useEffect(() => {
    if (!ref.current || !product) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('animate-slideUp'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [product])

  const toggleFav = async () => {
    try {
      if (isFav) { await favorites.remove(id); setIsFav(false) }
      else { await favorites.add(id); setIsFav(true) }
    } catch {}
  }

  if (loading) return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="h-5 w-24 rounded skeleton" />
      <div className="h-10 w-72 rounded skeleton" />
      <div className="h-5 w-36 rounded skeleton" />
      <div className="h-32 rounded-2xl skeleton" />
      <div className="h-48 rounded-2xl skeleton" />
    </div>
  )
  if (!product) return null

  const sorted = [...product.listings].sort((a, b) => a.price - b.price)
  const history = product.price_history || []
  const maxPrice = history.length ? Math.max(...history.map(h => h.price)) : 1

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors text-sm group">
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5m7 7l-7-7 7-7"/></svg>
        Back
      </button>

      <div className="flex items-start justify-between gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white neon-text">{product.name}</h1>
          <div className="flex items-center gap-2 mt-2">
            {product.category && <span className="text-xs px-3 py-1 rounded-full bg-neon/10 text-neon border border-neon/10">{product.category}</span>}
            <span className="text-xs text-gray-500">{product.store_count} store{product.store_count !== 1 ? 's' : ''}</span>
          </div>
          {product.description && <p className="text-gray-400 text-sm mt-3 leading-relaxed max-w-xl">{product.description}</p>}
        </div>
        <button onClick={toggleFav}
          className={`shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
            isFav ? 'bg-gold text-base shadow-lg shadow-gold/20' : 'btn-neon text-gray-300'
          }`}>
          {isFav ? 'Saved' : 'Save'}
        </button>
      </div>

      {product.min_price != null && (
        <div className="glass-card rounded-2xl p-6 border-green/10 animate-scaleIn">
          <p className="text-xs text-gray-500 uppercase tracking-widest font-medium">Best Price</p>
          <div className="flex items-baseline gap-3 mt-1">
            <p className="text-4xl font-bold text-green" style={{ textShadow: '0 0 30px rgba(0,255,136,0.2)' }}>${product.min_price.toFixed(2)}</p>
            <span className="text-sm text-gray-500">from {product.store_count} store{product.store_count !== 1 ? 's' : ''}</span>
          </div>
        </div>
      )}

      <div ref={ref} className="opacity-0">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-neon to-magenta" />
          Listings
        </h2>
        {sorted.length === 0 ? (
          <div className="text-center py-12 glass rounded-2xl"><p className="text-gray-500">No listings yet</p></div>
        ) : (
          <div className="space-y-2">
            {sorted.map((l, i) => (
              <div key={l.id} className="glass-card rounded-xl p-4 flex items-center justify-between hover-lift border border-white/5" style={{ animationDelay: `${i*0.05}s` }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon/20 to-magenta/20 flex items-center justify-center text-white text-xs font-bold border border-white/5">
                    {l.store_name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-medium text-white">{l.store_name || `Store #${l.store_id}`}</p>
                    {l.url && <a href={l.url} target="_blank" rel="noreferrer" className="text-xs text-neon hover:underline inline-flex items-center gap-1 mt-0.5 opacity-70 hover:opacity-100 transition-opacity">View deal <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6m4-3h6v6m-11 5L21 3"/></svg></a>}
                  </div>
                </div>
                <span className="text-xl font-bold text-white">${l.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="opacity-0 animate-fadeIn" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-gold to-gold/50" />
            Price History
          </h2>
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-end gap-1.5 h-40 mb-4">
              {history.slice(-14).map((h, i) => (
                <PriceBar key={i} price={h.price} max={maxPrice} i={i} />
              ))}
            </div>
            <div className="space-y-1.5">
              {[...history].reverse().map((h, i) => (
                <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-white/5 last:border-0">
                  <span className="text-gray-400">{new Date(h.recorded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span className="font-medium text-white">${h.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
