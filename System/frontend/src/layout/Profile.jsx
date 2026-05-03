import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AddItem from './AddItem'

function Profile({ t, user, setUser }) {
    const navigate = useNavigate()
    const [orders, setOrders] = useState([])
    const [userProducts, setUserProducts] = useState([])
    const [userReviews, setUserReviews] = useState([])
    const [prodModalOpen, setProdModalOpen] = useState(false)
    const [editingProd, setEditingProd] = useState(null)
    const [prodForm, setProdForm] = useState({ name_en: '', name_tc: '', name_sc: '', description_en: '', description_tc: '', description_sc: '', price: '', stock_quantity: '', unit_en: 'kg', category_id: 1, created_by: null })
    const [prodLoading, setProdLoading] = useState(false)
    const [prodSubmitting, setProdSubmitting] = useState(false)
    const [prodError, setProdError] = useState('')
    const [prodSuccess, setProdSuccess] = useState('')
    const [prodLang, setProdLang] = useState('en')


    useEffect(() => {
        if (!user) navigate('/login')
    }, [user, navigate])

    useEffect(() => {
        if (!user) return
        fetch('/api/orders')
            .then(r => r.json())
            .then((ordersJson) => {
                if (ordersJson.status === 'success' && Array.isArray(ordersJson.data)) {
                    const myOrders = ordersJson.data.filter(o => o.customer_id === user.user_id)
                    setOrders(myOrders)
                }
            })
            .catch(err => console.error('Failed to fetch orders:', err))
    }, [user])

    // fetch user's products and reviews
    useEffect(() => {
        if (!user) return
        setProdLoading(true)
        Promise.all([
            fetch(`/api/products/${user.user_id}`).then(r => r.json()),
            fetch(`/api/products/${user.user_id}/reviews`).then(r => r.json())
        ])
            .then(([prodJson, revJson]) => {
                if (prodJson.status === 'success' && Array.isArray(prodJson.data)) {
                    const my = prodJson.data.filter(p => Number(p.created_by) === Number(user.user_id))
                    setUserProducts(my)
                }
                if (revJson.status === 'success' && Array.isArray(revJson.data)) {
                    const myr = revJson.data.filter(r => Number(r.customer_id) === Number(user.user_id) || Number(r.user_id) === Number(user.user_id))
                    setUserReviews(myr.sort((a, b) => new Date(b.review_date) - new Date(a.review_date)))
                }
            })
            .catch(err => console.error('Failed to fetch products/reviews:', err))
            .finally(() => setProdLoading(false))
    }, [user])

    const handleLogout = () => {
        localStorage.removeItem('user')
        setUser(null)
        navigate('/')
    }

    if (!user) return null

    async function refreshProducts() {
        try {
            const res = await fetch('/api/products/details')
            const j = await res.json()
            if (j.status === 'success' && Array.isArray(j.data)) {
                const my = j.data.filter(p => Number(p.created_by) === Number(user.user_id))
                setUserProducts(my)
            }
        } catch (err) {
            console.error('Failed to refresh products:', err)
        }
    }

    async function handleProdDelete(id) {
        if (!confirm('Delete this product?')) return
        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Delete failed')
            setUserProducts(prev => prev.filter(p => p.product_id !== id && p.id !== id))
        } catch (err) {
            alert(err.message || 'Delete failed')
        }
    }

    function openProdEditor(p) {
        setProdError('')
        setProdSuccess('')
        setProdLang('en')
        if (p) {
            setEditingProd(p.product_id || p.id)
            setProdForm({
                name_en: p.name_en || p.name || '',
                name_tc: p.name_tc || '',
                name_sc: p.name_sc || '',
                description_en: p.description_en || '',
                description_tc: p.description_tc || '',
                description_sc: p.description_sc || '',
                price: p.price != null ? String(p.price) : '',
                stock_quantity: p.stock_quantity != null ? String(p.stock_quantity) : '',
                unit_en: p.unit_en || 'kg',
                category_id: p.category_id || 1,
                created_by: p.created_by || user.user_id
            })
        } else {
            setEditingProd(null)
            setProdForm({
                name_en: '',
                name_tc: '',
                name_sc: '',
                description_en: '',
                description_tc: '',
                description_sc: '',
                price: '',
                stock_quantity: '',
                unit_en: 'kg',
                category_id: 1,
                created_by: user.user_id
            })
        }
        setProdModalOpen(true)
    }

    function closeProdEditor() {
        setProdModalOpen(false)
        setEditingProd(null)
        setProdError('')
        setProdSuccess('')
    }

    async function saveProduct(e) {
        e.preventDefault()
        if (prodSubmitting) return
        setProdSubmitting(true)
        setProdError('')
        setProdSuccess('')
        const payload = {
            category_id: Number(prodForm.category_id),
            name_en: prodForm.name_en,
            name_tc: prodForm.name_tc || undefined,
            name_sc: prodForm.name_sc || undefined,
            description_en: prodForm.description_en || undefined,
            description_tc: prodForm.description_tc || undefined,
            description_sc: prodForm.description_sc || undefined,
            price: Number(prodForm.price || 0),
            stock_quantity: prodForm.stock_quantity ? Number(prodForm.stock_quantity) : undefined,
            unit_en: prodForm.unit_en,
            created_by: prodForm.created_by || user.user_id
        }
        try {
            const url = editingProd ? `/api/products/${editingProd}` : '/api/products'
            const method = editingProd ? 'PUT' : 'POST'
            const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
            const j = await res.json()
            if (!res.ok || j.status !== 'success') throw new Error(j.err_message || 'Save failed')
            await refreshProducts()
            setProdSuccess('Saved successfully')
            setTimeout(() => closeProdEditor(), 700)
        } catch (err) {
            setProdError(err.message || 'Save failed')
        } finally {
            setProdSubmitting(false)
        }
    }


    return (
        <div className="max-w-4xl mx-auto my-8 px-6 animate-fade-in">

            {/* User Profile Card */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-8 border border-border/20">
                {/* Banner */}
                <div className="h-28 bg-gradient-to-r from-green-dark via-green to-green-light relative">
                    <div className="absolute -bottom-10 left-8">
                        <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-green-dark text-3xl font-bold shadow-lg border-4 border-white">
                            {user.full_name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                    </div>
                </div>

                <div className="pt-14 pb-8 px-8">
                    <div className="flex items-start justify-between mb-6 max-sm:flex-col max-sm:gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-text" style={{ fontFamily: "'Playfair Display', serif" }}>{user.full_name}</h1>
                            <p className="text-muted text-sm mt-1 flex items-center gap-2">
                                <span className="bg-green-light text-green-dark px-2.5 py-0.5 rounded-full text-xs font-bold uppercase">
                                    {t(`profile.role.${user.role}`)}
                                </span>
                                {user.email}
                            </p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="px-5 py-2.5 rounded-full text-sm font-semibold bg-red-50 text-red-500 hover:bg-red-100 transition-colors cursor-pointer"
                        >
                            {t('top.logout')}
                        </button>
                    </div>

                    <div className="grid grid-cols-4 gap-4 max-sm:grid-cols-2">
                        <div className="p-4 bg-bg/70 rounded-2xl text-center border border-border/20">
                            <p className="text-xs text-muted uppercase mb-1 tracking-wider">{t('profile.email')}</p>
                            <p className="font-semibold text-sm truncate">{user.email}</p>
                        </div>
                        <div className="p-4 bg-bg/70 rounded-2xl text-center border border-border/20">
                            <p className="text-xs text-muted uppercase mb-1 tracking-wider">{t('profile.phone')}</p>
                            <p className="font-semibold text-sm">{user.phone || '—'}</p>
                        </div>
                        <div className="p-4 bg-bg/70 rounded-2xl text-center border border-border/20">
                            <p className="text-xs text-muted uppercase mb-1 tracking-wider">{t('profile.totalOrders')}</p>
                            <p className="font-bold text-xl gradient-text">{orders.length}</p>
                        </div>
                        <div className="p-4 bg-bg/70 rounded-2xl text-center border border-border/20">
                            <p className="text-xs text-muted uppercase mb-1 tracking-wider">{t('profile.memberSince')}</p>
                            <p className="font-semibold text-sm">
                                {user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* My Products (uploaded by this user) */}
            {(user.role === 'farmer' || user.role === 'admin') &&
                <div className="mt-8 bg-white rounded-2xl shadow-sm p-6 border border-border/20">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold">{t('profile.myProducts')}</h2>
                        <div className="flex items-center gap-2">
                            <AddItem t={t} onProductAdded={refreshProducts} user={user} />
                        </div>
                    </div>

                    {prodLoading ? (
                        <p className="text-center text-muted py-6">{t('profile.loadingProducts')}</p>
                    ) : userProducts.length === 0 ? (
                        <p className="text-center text-muted py-6">{t('profile.noProducts')}</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs text-muted border-b border-border/40">
                                        <th className="py-2">{t('profile.productName')}</th>
                                        <th className="py-2">{t('profile.uploader')}</th>
                                        <th className="py-2">{t('profile.price')}</th>
                                        <th className="py-2">{t('profile.stock')}</th>
                                        <th className="py-2">{t('profile.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {userProducts.map(p => (
                                        <tr key={p.product_id || p.id} className="border-b border-border/30">
                                            <td className="py-2">{p.name_en || p.name || 'Unnamed'}</td>
                                            <td className="py-2">{p.uploader_name || user.full_name || '-'}</td>
                                            <td className="py-2">{p.price ?? '-'}</td>
                                            <td className="py-2">{p.stock_quantity ?? '-'}</td>
                                            <td className="py-2">
                                                <div className="flex gap-2">
                                                    <button onClick={() => openProdEditor(p)} className="px-3 py-1.5 bg-green text-white rounded-lg text-xs font-semibold hover:bg-green-dark transition-colors cursor-pointer">{t('profile.edit')}</button>
                                                    <button onClick={() => handleProdDelete(p.product_id || p.id)} className="px-2 py-1 bg-red-600 text-white rounded-md text-xs">{t('profile.delete')}</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>}

            {/* Product editor modal */}
            {prodModalOpen && (
                <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={closeProdEditor}>
                    <div className="w-96 max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-border/50 flex flex-col animate-fade-in" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b border-border/40">
                            <h3 className="font-bold text-lg gradient-text">{editingProd ? t('profile.editProduct') : t('profile.addProduct')}</h3>
                            <button onClick={closeProdEditor} className="text-muted hover:text-text text-xl cursor-pointer">✕</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 text-sm">
                            {prodSuccess && (
                                <div className="mb-3 p-3 bg-green-50 border border-green-300 rounded-xl text-green-700 text-sm font-medium flex items-center gap-2 animate-fade-in">
                                    ✓ {prodSuccess}
                                </div>
                            )}
                            {prodError && (
                                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
                                    ⚠ {prodError}
                                </div>
                            )}

                            <form onSubmit={saveProduct} className="flex flex-col gap-3">
                                <label className="flex flex-col gap-1 font-medium">
                                    Category
                                    <select
                                        value={prodForm.category_id}
                                        onChange={e => setProdForm({ ...prodForm, category_id: e.target.value })}
                                        className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                    >
                                        <option value="1">{t('home.filter.leafy')}</option>
                                        <option value="2">{t('home.filter.root')}</option>
                                        <option value="3">{t('home.filter.fruit')}</option>
                                    </select>
                                </label>

                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setProdLang('en')} className={`px-3 py-1 rounded-md text-sm ${prodLang === 'en' ? 'bg-green text-white' : 'bg-bg text-muted'}`}>English</button>
                                    <button type="button" onClick={() => setProdLang('tc')} className={`px-3 py-1 rounded-md text-sm ${prodLang === 'tc' ? 'bg-green text-white' : 'bg-bg text-muted'}`}>繁體中文</button>
                                    <button type="button" onClick={() => setProdLang('sc')} className={`px-3 py-1 rounded-md text-sm ${prodLang === 'sc' ? 'bg-green text-white' : 'bg-bg text-muted'}`}>简体中文</button>
                                </div>

                                {prodLang === 'en' && (
                                    <>
                                        <label className="flex flex-col gap-1 font-medium">
                                            Name (English)
                                            <input
                                                value={prodForm.name_en}
                                                onChange={e => setProdForm({ ...prodForm, name_en: e.target.value })}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                                required
                                            />
                                        </label>
                                        <label className="flex flex-col gap-1 font-medium">
                                            Description (English)
                                            <textarea
                                                value={prodForm.description_en}
                                                onChange={e => setProdForm({ ...prodForm, description_en: e.target.value })}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            />
                                        </label>
                                    </>
                                )}

                                {prodLang === 'tc' && (
                                    <>
                                        <label className="flex flex-col gap-1 font-medium">
                                            中文名稱
                                            <input
                                                value={prodForm.name_tc}
                                                onChange={e => setProdForm({ ...prodForm, name_tc: e.target.value })}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            />
                                        </label>
                                        <label className="flex flex-col gap-1 font-medium">
                                            描述 (中文)
                                            <textarea
                                                value={prodForm.description_tc}
                                                onChange={e => setProdForm({ ...prodForm, description_tc: e.target.value })}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            />
                                        </label>
                                    </>
                                )}

                                {prodLang === 'sc' && (
                                    <>
                                        <label className="flex flex-col gap-1 font-medium">
                                            中文名称
                                            <input
                                                value={prodForm.name_sc}
                                                onChange={e => setProdForm({ ...prodForm, name_sc: e.target.value })}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            />
                                        </label>
                                        <label className="flex flex-col gap-1 font-medium">
                                            描述 (中文)
                                            <textarea
                                                value={prodForm.description_sc}
                                                onChange={e => setProdForm({ ...prodForm, description_sc: e.target.value })}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            />
                                        </label>
                                    </>
                                )}

                                <div className="grid grid-cols-2 gap-3">
                                    <label className="flex flex-col gap-1 font-medium">
                                        Price
                                        <input
                                            value={prodForm.price}
                                            onChange={e => setProdForm({ ...prodForm, price: e.target.value })}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            required
                                        />
                                    </label>
                                    <label className="flex flex-col gap-1 font-medium">
                                        Stock
                                        <input
                                            value={prodForm.stock_quantity}
                                            onChange={e => setProdForm({ ...prodForm, stock_quantity: e.target.value })}
                                            type="number"
                                            step="1"
                                            min="0"
                                            className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                        />
                                    </label>
                                </div>

                                <label className="flex flex-col gap-1 font-medium">
                                    Unit
                                    <select
                                        value={prodForm.unit_en}
                                        onChange={e => setProdForm({ ...prodForm, unit_en: e.target.value })}
                                        className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                    >
                                        <option value="kg">kg 公斤</option>
                                        <option value="bunch">bunch 扎</option>
                                        <option value="piece">piece 個</option>
                                    </select>
                                </label>

                                <div className="flex items-center gap-2 justify-end mt-2">
                                    <button type="button" onClick={closeProdEditor} className="px-4 py-2 rounded-xl bg-bg text-muted font-semibold hover:bg-border/30 transition-colors cursor-pointer">Cancel</button>
                                    <button type="submit" disabled={prodSubmitting} className="px-4 py-2 rounded-xl bg-green text-white font-semibold hover:bg-green-dark transition-colors cursor-pointer disabled:opacity-50">
                                        {prodSubmitting ? 'Saving...' : 'Save'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* My Reviews (written by this user) */}
            <div className="mt-8 bg-white rounded-2xl shadow-sm p-6 border border-border/20">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold">{t('profile.myReviews')}</h2>
                    <div className="text-sm text-muted">{userReviews.length} {t('profile.reviews')}</div>
                </div>

                {prodLoading ? (
                    <p className="text-center text-muted py-6">{t('profile.loadingReviews')}</p>
                ) : userReviews.length === 0 ? (
                    <p className="text-center text-muted py-6">{t('profile.noReviews')}</p>
                ) : (
                    <div className="flex flex-col gap-4">
                        {userReviews.map(r => (
                            <div key={r.review_id} className="border border-border rounded-xl p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="font-semibold">{r.product_name || `Product #${r.product_id}`}</div>
                                    <div className="text-sm text-muted">{new Date(r.review_date).toLocaleDateString()}</div>
                                </div>
                                <div className="text-sm mb-2">{Array.from({ length: 5 }).map((_, i) => (<span key={i} className={i < r.rating ? 'text-yellow-400' : 'text-gray-300'}>★</span>))}</div>
                                {r.comment && <p className="text-sm text-muted">{r.comment}</p>}
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    )
}

export default Profile
