import { useState, useEffect } from 'react'
import { products, stores } from '../lib/api'

export default function AddProduct({ onCreated }) {
  const [form, setForm] = useState({ name: '', description: '', category: '', image_url: '' })
  const [storeList, setStoreList] = useState([])
  const [listing, setListing] = useState({ store_id: '', price: '', url: '' })
  const [newStore, setNewStore] = useState({ name: '', url: '' })
  const [showNewStore, setShowNewStore] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)

  useEffect(() => { stores.list().then(setStoreList).catch(() => {}) }, [])

  const createStore = async (e) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const s = await stores.create(newStore)
      setStoreList([...storeList, s])
      setListing({ ...listing, store_id: s.id })
      setShowNewStore(false); setNewStore({ name: '', url: '' })
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError(''); setSuccess('')
    try {
      const p = await products.create(form)
      if (listing.store_id && listing.price) {
        await products.addListing(p.id, { store_id: Number(listing.store_id), price: Number(listing.price), url: listing.url })
      }
      setSuccess(`${p.name} added!`)
      setTimeout(() => onCreated(p.id), 1200)
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-lg mx-auto space-y-5 sm:space-y-6 animate-fadeIn">
      <div className="text-center">
        <div className="w-14 sm:w-16 h-14 sm:h-16 mx-auto mb-4 sm:mb-5 rounded-2xl bg-gradient-to-br from-neon via-magenta to-violet flex items-center justify-center text-lg sm:text-xl font-black text-base shadow-2xl animate-glow-pulse">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#03030a" strokeWidth="2.5" strokeLinecap="round" className="w-6 sm:w-7 h-6 sm:h-7"><circle cx="12" cy="12" r="10"/><path d="M12 8v8m-4-4h8"/></svg>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-primary bg-gradient-to-r from-neon to-magenta bg-clip-text text-transparent">Add Product</h1>
        <p className="text-muted text-xs sm:text-sm mt-1 font-light">Add a product with its price from any store</p>
      </div>

      <div className="flex items-center gap-2 justify-center">
        {[1, 2].map(s => (
          <button key={s} onClick={() => setStep(s)}
            className={`w-8 h-8 rounded-full text-xs font-bold transition-all duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center ${
              step >= s ? 'bg-neon text-base shadow-neon' : 'bg-glass-border text-muted'
            }`}>{s}</button>
        ))}
        <span className="text-xs text-muted ml-2 font-medium">{step === 1 ? 'Details' : 'Price & Store'}</span>
      </div>

      <form onSubmit={submit} className="space-y-4 sm:space-y-5">
        {step === 1 && (
          <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4 animate-slideUp border border-glass-border">
            <h2 className="text-sm font-bold text-primary flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-neon/20 text-neon text-xs flex items-center justify-center font-bold border border-neon/20 shrink-0">1</span>
              Product Details
            </h2>
            <input className="w-full px-4 py-3 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" placeholder="Product name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
            <textarea className="w-full px-4 py-3 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none resize-none text-sm" placeholder="Description (optional)" rows={2} value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />
            <div className="flex flex-col sm:flex-row gap-3">
              <input className="flex-1 px-4 py-3 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" placeholder="Category (e.g. Electronics)" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} />
              <input className="flex-1 px-4 py-3 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" placeholder="Image URL (optional)" value={form.image_url} onChange={(e) => setForm({...form, image_url: e.target.value})} />
            </div>
            <button type="button" onClick={() => setStep(2)} disabled={!form.name}
              className="w-full py-3 btn-glow rounded-xl text-sm font-bold disabled:opacity-50">Next Step</button>
          </div>
        )}

        {step === 2 && (
          <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4 animate-slideUp border border-glass-border">
            <h2 className="text-sm font-bold text-primary flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-neon/20 text-neon text-xs flex items-center justify-center font-bold border border-neon/20 shrink-0">2</span>
              Price & Store
            </h2>

            {storeList.length > 0 ? (
              <select className="w-full px-4 py-3 glass rounded-xl text-primary focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" value={listing.store_id} onChange={(e) => setListing({...listing, store_id: e.target.value})}>
                <option value="">Select store</option>
                {storeList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            ) : (
              <p className="text-sm text-muted italic">No stores yet. Add one below.</p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <input className="flex-1 px-4 py-3 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" type="number" step="0.01" placeholder="Price" value={listing.price} onChange={(e) => setListing({...listing, price: e.target.value})} />
              <input className="flex-1 px-4 py-3 glass rounded-xl text-primary placeholder-muted focus:border-neon/30 transition-all border border-glass-border focus:outline-none text-sm min-h-[44px]" placeholder="Product URL (optional)" value={listing.url} onChange={(e) => setListing({...listing, url: e.target.value})} />
            </div>

            <button type="button" onClick={() => setShowNewStore(!showNewStore)} className="text-sm text-neon hover:text-neon/80 transition-colors font-medium min-h-[44px]">
              {showNewStore ? '- Cancel' : '+ Add new store'}
            </button>

            {showNewStore && (
              <div className="glass rounded-xl p-4 space-y-3 animate-slideUp border border-glass-border">
                <input className="w-full px-3 py-2.5 glass rounded-lg text-primary placeholder-muted text-sm border border-glass-border focus:border-neon/20 focus:outline-none transition-all min-h-[44px]" placeholder="Store name" value={newStore.name} onChange={(e) => setNewStore({...newStore, name: e.target.value})} />
                <input className="w-full px-3 py-2.5 glass rounded-lg text-primary placeholder-muted text-sm border border-glass-border focus:border-neon/20 focus:outline-none transition-all min-h-[44px]" placeholder="Store URL (optional)" value={newStore.url} onChange={(e) => setNewStore({...newStore, url: e.target.value})} />
                <button type="button" onClick={createStore} disabled={loading || !newStore.name}
                  className="px-4 py-2 btn-glow rounded-lg text-sm font-bold disabled:opacity-50 min-h-[44px]">Save Store</button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="button" onClick={() => setStep(1)}
                className="flex-1 py-3 btn-ghost rounded-xl text-sm font-medium min-h-[44px]">Back</button>
              <button type="submit" disabled={loading || !form.name}
                className="flex-1 py-3 btn-glow rounded-xl text-sm font-bold disabled:opacity-50 min-h-[44px]">
                {loading
                  ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4 31.4" strokeLinecap="round" /></svg> Adding...</span>
                  : 'Add Product'}
              </button>
            </div>
          </div>
        )}

        {error && <div className="bg-rose/[0.06] border border-rose/[0.12] rounded-xl px-4 py-3 text-rose text-sm flex items-center gap-2.5"><span className="w-5 h-5 rounded-full bg-rose/10 flex items-center justify-center text-xs font-bold shrink-0">!</span> {error}</div>}
        {success && <div className="bg-green/[0.06] border border-green/[0.12] rounded-xl px-4 py-3 text-green text-sm flex items-center gap-2.5"><span className="w-5 h-5 rounded-full bg-green/10 flex items-center justify-center text-xs font-bold shrink-0">&#10003;</span> {success}</div>}
      </form>
    </div>
  )
}
