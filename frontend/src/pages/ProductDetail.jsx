import { useState, useEffect, useRef } from 'react'
import { products, favorites } from '../lib/api'

function PriceBar({ price, max, i }) {
  const h = (price / max) * 100
  return (
    <div className="flex-1 flex flex-col items-center gap-1 group relative">
      <div className="absolute -top-9 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-glass backdrop-blur-xl px-2.5 py-1.5 rounded-lg text-xs text-primary whitespace-nowrap shadow-2xl border border-glass-border z-10">${price.toFixed(2)}</div>
      <div
        className="w-full rounded-t-lg bg-gradient-to-t from-neon/40 to-magenta/20 transition-all duration-500 hover:from-neon/70 hover:to-magenta/40 cursor-pointer"
        style={{ height: `${h}%`, animation: `bar-rise 0.7s cubic-bezier(0.23,1,0.32,1) ${i*0.07}s both`, transformOrigin: 'bottom' }}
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
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="h-5 w-24 rounded skeleton" />
      <div className="h-48 sm:h-52 rounded-2xl skeleton" />
      <div className="h-10 w-56 sm:w-72 rounded skeleton" />
      <div className="h-5 w-36 rounded skeleton" />
      <div className="h-32 rounded-2xl skeleton" />
      <div className="h-48 rounded-2xl skeleton" />
    </div>
  )
  if (!product) return null

  const sorted = [...product.listings].sort((a, b) => a.price - b.price)
  const history = product.price_history || []
  const maxPrice = history.length ? Math.max(...history.map(h => h.price)) : 1
  const imgSeed = product.name?.replace(/\s/g, '') || id || 'product'

  return (
    <div className="max-w-3xl mx-auto space-y-6 sm:space-y-7">
      <button onClick={onBack} className="flex items-center gap-2 text-secondary hover:text-primary transition-all text-sm group btn-ghost rounded-lg px-3 py-1.5 w-fit min-h-[44px]">
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5m7 7l-7-7 7-7"/></svg>
        Back
      </button>

      <div className="relative h-44 sm:h-52 md:h-64 rounded-2xl overflow-hidden glass-card border-0 animate-scaleIn">
        <img
          src={`https://picsum.photos/seed/${imgSeed}/1200/600`}
          alt={product.name}
          className="w-full h-full object-cover transition-all duration-700 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-base via-base/50 to-transparent" />
        <div className="absolute bottom-4 sm:bottom-5 left-4 sm:left-5 right-4 sm:right-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-primary neon-text truncate">{product.name}</h1>
              <div className="flex items-center gap-2 mt-1.5 sm:mt-2 flex-wrap">
                {product.category && <span className="text-[11px] px-2.5 sm:px-3 py-1 rounded-full bg-neon/10 text-neon border border-neon/10 font-semibold">{product.category}</span>}
                <span className="text-xs text-secondary">{product.store_count} store{product.store_count !== 1 ? 's' : ''}</span>
              </div>
            </div>
            <button onClick={toggleFav}
              className={`shrink-0 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 min-h-[44px] ${
                isFav ? 'bg-gold/15 text-gold border border-gold/20 shadow-lg shadow-gold/10' : 'btn-neon text-secondary'
              }`}>
              {isFav ? (
                <span className="flex items-center gap-1.5"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> Saved</span>
              ) : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {product.description && (
        <p className="text-sm text-secondary leading-relaxed animate-fadeIn px-1">{product.description}</p>
      )}

      {product.min_price != null && (
        <div className="glass-premium rounded-2xl p-5 sm:p-6 border-green/10 animate-scaleIn">
          <p className="text-xs text-muted uppercase tracking-[0.15em] font-semibold">Best Price</p>
          <div className="flex items-baseline gap-3 mt-1.5">
            <p className="text-4xl sm:text-5xl font-black text-green">${product.min_price.toFixed(2)}</p>
            <span className="text-sm text-muted">from {product.store_count} store{product.store_count !== 1 ? 's' : ''}</span>
          </div>
        </div>
      )}

      <div ref={ref} className="opacity-0">
        <h2 className="text-base sm:text-lg font-bold text-primary mb-3 sm:mb-4 flex items-center gap-2">
          <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-neon to-magenta shrink-0" />
          Listings
        </h2>
        {sorted.length === 0 ? (
          <div className="text-center py-12 sm:py-14 glass rounded-2xl border border-glass-border"><p className="text-muted">No listings yet</p></div>
        ) : (
          <div className="space-y-2">
            {sorted.map((l, i) => (
              <div key={l.id} className="glass-card rounded-xl p-3 sm:p-4 flex items-center justify-between hover-lift border border-glass-border animate-slideUp" style={{ animationDelay: `${i*0.06}s` }}>
                <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                  <div className="w-10 sm:w-11 h-10 sm:h-11 rounded-xl bg-gradient-to-br from-neon/20 via-magenta/10 to-violet/20 flex items-center justify-center text-primary text-sm sm:text-base font-black border border-glass-border shadow-lg shrink-0">
                    {l.store_name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-primary truncate">{l.store_name || `Store #${l.store_id}`}</p>
                    {l.url && <a href={l.url} target="_blank" rel="noreferrer" className="text-xs text-neon hover:underline inline-flex items-center gap-1 mt-0.5 opacity-60 hover:opacity-100 transition-all">View deal <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6m4-3h6v6m-11 5L21 3"/></svg></a>}
                  </div>
                </div>
                <span className="text-lg sm:text-xl font-black text-primary shrink-0 ml-3">${l.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="opacity-0 animate-fadeIn" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-base sm:text-lg font-bold text-primary mb-3 sm:mb-4 flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-gold to-coral shrink-0" />
            Price History
          </h2>
          <div className="glass-premium rounded-2xl p-5 sm:p-6">
            <div className="flex items-end gap-1.5 h-36 sm:h-44 mb-4 sm:mb-5">
              {history.slice(-14).map((h, i) => (
                <PriceBar key={i} price={h.price} max={maxPrice} i={i} />
              ))}
            </div>
            <div className="space-y-1">
              {[...history].reverse().map((h, i) => (
                <div key={i} className="flex items-center justify-between text-sm py-2 sm:py-2.5 border-b border-glass-border last:border-0 hover:bg-glass-border/30 rounded px-2 -mx-2 transition-colors">
                  <span className="text-secondary">{new Date(h.recorded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span className="font-bold text-primary">${h.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
