import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function Profile({ t, lang, user, setUser }) {
    const navigate = useNavigate()
    const [orders, setOrders] = useState([])
    const [orderItems, setOrderItems] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!user) navigate('/login')
    }, [user, navigate])

    useEffect(() => {
        if (!user) return
        setLoading(true)

        Promise.all([
            fetch('/api/orders').then(r => r.json()),
            fetch('/api/order_items/details').then(r => r.json())
        ])
            .then(([ordersJson, itemsJson]) => {
                if (ordersJson.status === 'success' && Array.isArray(ordersJson.data)) {
                    const myOrders = ordersJson.data.filter(o => o.customer_id === user.user_id)
                    setOrders(myOrders)
                }
                if (itemsJson.status === 'success' && Array.isArray(itemsJson.data)) {
                    setOrderItems(itemsJson.data)
                }
            })
            .catch(err => console.error('Failed to fetch orders:', err))
            .finally(() => setLoading(false))
    }, [user])

    const handleLogout = () => {
        localStorage.removeItem('user')
        setUser(null)
        navigate('/')
    }

    if (!user) return null

    const statusColor = {
        pending: 'bg-yellow-100 text-yellow-700',
        confirmed: 'bg-blue-100 text-blue-700',
        delivered: 'bg-green-100 text-green-700',
        cancelled: 'bg-red-100 text-red-700'
    }

    const totalSpent = orders.reduce((s, o) => s + Number(o.total_amount || 0), 0)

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
                            <h1 className="text-2xl font-bold text-text" style={{fontFamily: "'Playfair Display', serif"}}>{user.full_name}</h1>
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

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-4 max-sm:grid-cols-1">
                <button onClick={() => navigate('/my-orders')}
                    className="card-hover bg-white rounded-2xl shadow-sm p-6 text-center cursor-pointer border border-border/20 transition-all">
                    <span className="text-3xl mb-2 block">📦</span>
                    <p className="font-bold text-text">{t('nav.myorders')}</p>
                    <p className="text-xs text-muted mt-1">View your order history</p>
                </button>
                <button onClick={() => navigate('/reviews')}
                    className="card-hover bg-white rounded-2xl shadow-sm p-6 text-center cursor-pointer border border-border/20 transition-all">
                    <span className="text-3xl mb-2 block">⭐</span>
                    <p className="font-bold text-text">{t('nav.reviews')}</p>
                    <p className="text-xs text-muted mt-1">Read & write reviews</p>
                </button>
                <button onClick={() => navigate('/product')}
                    className="card-hover bg-white rounded-2xl shadow-sm p-6 text-center cursor-pointer border border-border/20 transition-all">
                    <span className="text-3xl mb-2 block">🥬</span>
                    <p className="font-bold text-text">{t('home.hero.cta')}</p>
                    <p className="text-xs text-muted mt-1">Browse fresh produce</p>
                </button>
            </div>

        </div>
    )
}

export default Profile
