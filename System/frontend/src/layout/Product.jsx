import { useState, useEffect, use } from 'react'
import Recipe from './Recipe'

function Product({ t, fontSize, lang, setCart, searchTerm, statusFilter, setStatusFilter, match, setMatch }) {

  const categoryMap = { leafy: 1, root: 2, fruit: 3 }

  // Sidebar
  const [category, setCategory] = useState('all')
  useEffect(() => {
    setCategory(statusFilter)
  })
  const [organicOnly, setOrganicOnly] = useState(false)
  const [addedId, setAddedId] = useState(null)

  function Sidebar({ t, category, setCategory, organicOnly, setOrganicOnly, statusFilter, setStatusFilter, fontSize, categoryMap }) {
    const categories = [
      { key: 'all', label: t('home.filter.all'), icon: '🌾' },
      { key: 'leafy', label: t('home.filter.leafy'), icon: '🥬' },
      { key: 'root', label: t('home.filter.root'), icon: '🥕' },
      { key: 'fruit', label: t('home.filter.fruit'), icon: '🍅' }
    ]

    return (
      <aside className="w-[240px] shrink-0 self-start sticky top-20 max-md:w-full max-md:static">
        <div className="bg-white rounded-2xl shadow-sm p-6 animate-fade-in">
          <h3 className="text-lg font-bold mb-5 gradient-text">{t('home.filter.title')}</h3>

          <div className="mb-5">
            <h4 className="text-xs uppercase text-muted mb-3 tracking-wider font-semibold">{t('home.filter.category')}</h4>
            <div className="flex flex-col gap-1">
              {categories.map(c => (
                <label key={c.key}
                  className={`flex items-center gap-3 py-2.5 px-3 text-sm cursor-pointer rounded-xl transition-all ${(category === c.key || statusFilter === c.key)
                    ? 'bg-green-light text-green-dark font-semibold'
                    : 'hover:bg-bg text-text/80'
                    }`}>
                  <input type="radio" name="category"
                    checked={category === c.key || statusFilter === c.key}
                    onChange={() => {
                      setCategory(c.key)
                      setStatusFilter(c.key)
                    }} className="accent-green hidden" />
                  <span>{c.icon}</span>
                  {c.label}
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-border/50 pt-4">
            <label className="flex items-center gap-3 py-2 text-sm cursor-pointer hover:bg-bg rounded-lg px-2 transition-colors">
              <input type="checkbox" checked={organicOnly} onChange={() => setOrganicOnly(!organicOnly)} className="accent-green w-4 h-4" />
              <span className="flex items-center gap-1">🌿 {t('home.filter.organic')}</span>
            </label>
          </div>
        </div>
      </aside>
    )
  }

  // product type
  const [data, setData] = useState([]);
  useEffect(() => {
    fetch('/api/products')
      .then(response => response.json())
      .then(json => {
        if (json.status === 'success' && Array.isArray(json.data)) {
          setData(json.data)
        } else {
          console.error('API error:', json)
        }
      })
      .catch(error => console.error('抓取數據時出錯：', error));
  }, []);

  const handleAddToCart = (p) => {
    setCart(prev => {
      const exists = prev.find(c => c.product_id === p.product_id)
      if (exists) return prev.map(c => c.product_id === p.product_id ? { ...c, qty: (c.qty || 1) + 1 } : c)
      return [...prev, { ...p, qty: 1 }]
    })
    setAddedId(p.product_id)
    setTimeout(() => setAddedId(null), 1200)
  }

  const filtered = data
    .filter(p => {
      if (!searchTerm) return true
      const term = searchTerm.toLowerCase()
      return (
        (p.name_en && p.name_en.toLowerCase().includes(term)) ||
        (p.name_tc && p.name_tc.includes(term)) ||
        (p.name_sc && p.name_sc.includes(term)) ||
        (p.description_en && p.description_en.toLowerCase().includes(term)) ||
        (p.description_tc && p.description_tc.includes(term)) ||
        (p.description_sc && p.description_sc.includes(term))
      )
    })
    .filter(p => category === 'all' || p.category_id === categoryMap[category])
    .filter(p => !organicOnly || p.organic_certified)

  return (
    <div className="flex gap-8 max-w-7xl mx-auto my-8 px-6 max-md:flex-col">

      <Sidebar t={t} category={category}
        setCategory={setCategory}
        organicOnly={organicOnly}
        setOrganicOnly={setOrganicOnly}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        fontSize={fontSize} />

      <div className="flex-1 min-w-0">
        {/* Results count */}
        <div className="flex items-center justify-between mb-5 animate-fade-in">
          <p className="text-sm text-muted">
            {filtered.length} {t('home.card.weight') ? 'products' : 'products'}
          </p>
        </div>

        {data.length === 0 && <p className="text-center py-15 text-muted text-lg">{t('home.noProducts')}</p>}

        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6 stagger-children">
          {filtered.map(p => (
            <div key={p.product_id} className="bg-white rounded-2xl shadow-sm overflow-hidden card-hover animate-fade-in-up group">
              <div className="relative h-[200px] overflow-hidden">
                {p.image_url && (
                  <img src={p.image_url} alt={p.name_en}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {p.organic_certified && (
                  <span className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full text-xs font-bold text-green-dark shadow-sm">
                    🌿 Organic
                  </span>
                )}
              </div>
              <div className="p-5">
                <div className="font-bold text-base mb-1 text-text">{p[`name_${lang}`]}</div>
                <div className="text-sm text-muted mb-3 line-clamp-2">{p[`description_${lang}`]}</div>

                <div className="flex flex-wrap gap-2 text-xs text-muted mb-4">
                  <span className="bg-bg px-2.5 py-1 rounded-full">SKU: {p.sku || '—'}</span>
                  <span className="bg-bg px-2.5 py-1 rounded-full">{t('home.card.weight')}: {p.stock_quantity} {p[`unit_${lang}`] || p.unit_en}</span>
                </div>

                <label className="flex items-center gap-3 py-2 text-sm cursor-pointer hover:bg-bg rounded-lg px-2 transition-colors">
                  <input
                    type="checkbox"
                    checked={match.includes(p.product_id)}
                    onChange={() => {
                      if (!match.includes(p.product_id)) {
                        setMatch((prev) => [...prev, p.product_id]);
                      } else {
                        setMatch((prev) => prev.filter(id => id !== p.product_id));
                      }
                    }}
                    className="accent-green w-4 h-4" />
                  <span className="flex items-center gap-1">{t('product.select')}</span>
                </label>

                <div className="flex justify-between items-center pt-3 border-t border-border/40">
                  <span className="text-xl font-bold gradient-text">
                    ${p.price}
                    <small className="text-xs font-normal text-muted ml-1">/{p[`unit_${lang}`] || p.unit_en}</small>
                  </span>
                  <button onClick={() => handleAddToCart(p)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full font-semibold text-sm cursor-pointer transition-all btn-shine ${addedId === p.product_id
                      ? 'bg-green-dark text-white scale-95'
                      : 'bg-green text-white hover:bg-green-dark hover:shadow-md'
                      }`}>
                    {addedId === p.product_id ? '✓' : '+'} {t('home.card.addToCart')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Recipe match={match} setMatch={setMatch} data={data} lang={lang} t={t} />
      {/* <AddItem onProductAdded={(newProduct) => setData(prev => [...prev, newProduct])} user={user} /> */}
    </div>
  )

}

export default Product