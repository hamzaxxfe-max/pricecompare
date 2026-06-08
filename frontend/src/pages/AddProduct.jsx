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
      setTimeout(() => onCreated(p.id), 1000)
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fadeIn">
      <div className="text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-neon to-magenta flex items-center justify-center text-xl font-extrabold text-base shadow-2xl animate-glow-pulse">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8m-4-4h8"/></svg>
        </div>
        <h1 className="text-2xl font-bold text-white neon-text">Add Product</h1>
        <p className="text-gray-500 text-sm mt-1">Add a product with its price from any store</p>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-neon/20 text-neon text-xs flex items-center justify-center font-bold border border-neon/20">1</span>
            Product Details
          </h2>
          <input className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" placeholder="Product name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
          <textarea className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all resize-none" placeholder="Description (optional)" rows={2} value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />
          <div className="flex gap-3">
            <input className="flex-1 px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" placeholder="Category" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} />
            <input className="flex-1 px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" placeholder="Image URL" value={form.image_url} onChange={(e) => setForm({...form, image_url: e.target.value})} />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-neon/20 text-neon text-xs flex items-center justify-center font-bold border border-neon/20">2</span>
            Price &amp; Store
          </h2>

          {storeList.length > 0 ? (
            <select className="w-full px-4 py-3 glass rounded-xl text-white focus:border-neon/30 transition-all" value={listing.store_id} onChange={(e) => setListing({...listing, store_id: e.target.value})}>
              <option value="">Select store</option>
              {storeList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          ) : (
            <p className="text-sm text-gray-500">No stores yet. Add one below.</p>
          )}

          <div className="flex gap-3">
            <input className="flex-1 px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" type="number" step="0.01" placeholder="Price" value={listing.price} onChange={(e) => setListing({...listing, price: e.target.value})} />
            <input className="flex-1 px-4 py-3 glass rounded-xl text-white placeholder-gray-600 focus:border-neon/30 transition-all" placeholder="Product URL" value={listing.url} onChange={(e) => setListing({...listing, url: e.target.value})} />
          </div>

          <button type="button" onClick={() => setShowNewStore(!showNewStore)} className="text-sm text-neon hover:text-neon/80 transition-colors">
            {showNewStore ? '- Cancel' : '+ Add new store'}
          </button>

          {showNewStore && (
            <div className="glass rounded-xl p-4 space-y-3 animate-slideUp">
              <input className="w-full px-3 py-2.5 glass rounded-lg text-white placeholder-gray-600 text-sm border border-white/5 focus:border-neon/20 transition-all" placeholder="Store name" value={newStore.name} onChange={(e) => setNewStore({...newStore, name: e.target.value})} />
              <input className="w-full px-3 py-2.5 glass rounded-lg text-white placeholder-gray-600 text-sm border border-white/5 focus:border-neon/20 transition-all" placeholder="Store URL" value={newStore.url} onChange={(e) => setNewStore({...newStore, url: e.target.value})} />
              <button type="button" onClick={createStore} disabled={loading || !newStore.name}
                className="px-4 py-2 btn-glow rounded-lg text-sm disabled:opacity-50">Save Store</button>
            </div>
          )}
        </div>

        {error && <div className="bg-rose/10 border border-rose/20 rounded-xl px-4 py-3 text-rose text-sm">! {error}</div>}
        {success && <div className="bg-green/10 border border-green/20 rounded-xl px-4 py-3 text-green text-sm flex items-center gap-2"><span className="text-lg">&#10003;</span> {success}</div>}

        <button type="submit" disabled={loading || !form.name}
          className="w-full py-3.5 btn-glow rounded-xl disabled:opacity-50">
          {loading
            ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4 31.4" strokeLinecap="round" /></svg> Adding...</span>
            : 'Add Product'}
        </button>
      </form>
    </div>
  )
}
