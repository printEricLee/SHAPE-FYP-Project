import { useNavigate, useLocation } from 'react-router-dom'

function Header({ t, lang, cart, setLang, searchTerm, setSearchTerm, statusFilter, setStatusFilter, user, setUser }) {
    const navigate = useNavigate()
    const location = useLocation()
    const cartQty = cart.reduce((s, p) => s + (p.qty || 1), 0)

    const isActive = (path) => location.pathname === path

    return (
        <header className="glass sticky top-0 z-50 border-b border-border/60 animate-slide-down">
            <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3 max-md:flex-col max-md:gap-3">
                {/* Logo */}
                <div className="flex items-center gap-2 cursor-pointer group" onClick={() => navigate('/')}>
                    <span className="text-2xl">🥬</span>
                    <span className="font-bold text-xl gradient-text tracking-tight group-hover:opacity-80 transition-opacity">
                        Vegetable Market
                    </span>
                </div>

                {/* Nav + Actions */}
                <div className="flex items-center gap-2 max-md:flex-wrap max-md:justify-center">
                    {/* Nav Links */}
                    <nav className="flex items-center gap-1 mr-2">
                        <button
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium text-sm cursor-pointer transition-all ${isActive('/product') ? 'bg-green-light text-green-dark' : 'text-text/70 hover:text-green-dark hover:bg-green-light/50'}`}
                            onClick={() => navigate('/product')}
                        >
                            📃 {t('nav.product')}
                        </button>
                        <button
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium text-sm cursor-pointer transition-all ${isActive('/reviews') ? 'bg-green-light text-green-dark' : 'text-text/70 hover:text-green-dark hover:bg-green-light/50'}`}
                            onClick={() => navigate('/reviews')}
                        >
                            ⭐ {t('nav.reviews')}
                        </button>
                        {user && (
                            <button
                                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium text-sm cursor-pointer transition-all ${isActive('/my-orders') ? 'bg-green-light text-green-dark' : 'text-text/70 hover:text-green-dark hover:bg-green-light/50'}`}
                                onClick={() => navigate('/my-orders')}
                            >
                                📦 {t('nav.myorders')}
                            </button>
                        )}
                        {/* {user?.role === 'admin' && (
                            <button
                                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium text-sm cursor-pointer transition-all ${isActive('/admin') ? 'bg-green-light text-green-dark' : 'text-text/70 hover:text-green-dark hover:bg-green-light/50'}`}
                                onClick={() => navigate('/admin')}
                            >
                                📊 {t('nav.admin')}
                            </button>
                        )} */}
                    </nav>

                    {/* Search */}
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">🔍</span>
                        <input
                            type="text"
                            placeholder={t('top.search')}
                            value={searchTerm}
                            onChange={e => {
                                setSearchTerm(e.target.value)
                                if (e.target.value && window.location.pathname !== '/product') {
                                    navigate('/product')
                                }
                            }}
                            className="pl-9 pr-4 py-2 rounded-full border border-border/70 bg-bg/60 text-sm w-44 focus:w-56 focus:border-green focus:bg-white focus:outline-none transition-all duration-300"
                        />
                    </div>

                    {/* Cart */}
                    <button
                        className={`relative inline-flex items-center p-2.5 rounded-full cursor-pointer transition-all ${isActive('/cart') ? 'bg-green-light text-green-dark' : 'text-text/70 hover:bg-green-light/50 hover:text-green-dark'}`}
                        onClick={() => navigate('/cart')}
                        aria-label="Cart"
                    >
                        <img src="./shopping-cart.png" alt="Cart" className="w-5 h-5" />
                        {cartQty > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 flex items-center justify-center rounded-full bg-accent text-white text-xs font-bold px-1">
                                {cartQty}
                            </span>
                        )}
                    </button>

                    {/* User */}
                    {user ? (
                        <button
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm cursor-pointer bg-gradient-to-r from-green to-green-dark text-white shadow-sm hover:shadow-md hover:opacity-90 transition-all"
                            onClick={() => navigate('/profile')}
                        >
                            <span className="w-6 h-6 rounded-full bg-white/25 flex items-center justify-center text-xs font-bold">
                                {!user.icon ? user.full_name?.charAt(0)?.toUpperCase() : 
                                <img src={user.icon} alt="User Icon" className="w-full h-full rounded-full object-cover" />}
                            </span>
                            {user.full_name}
                        </button>
                    ) : (
                        <button
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm cursor-pointer bg-green text-white hover:bg-green-dark transition-colors btn-shine"
                            onClick={() => navigate('/login')}
                        >
                            <img src='./account.png' alt="Account" className="w-4 h-4 brightness-0 invert" />
                            {t('top.login')}
                        </button>
                    )}
                </div>
            </div>
        </header>
    )
}

export default Header