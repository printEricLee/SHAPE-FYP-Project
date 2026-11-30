import { useEffect, useState } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import './App.css'
import { translations } from './i18n'
import Header from './component/Header'
import HomePage from './layout/HomePage'
import Footer from './component/Footer'
import Product from './layout/Product'
import FontSize from './layout/FontSize'
import Cart from './layout/Cart'
import Login from './layout/Login'
import Profile from './layout/Profile'
import Checkout from './layout/Checkout'
import MyOrders from './layout/MyOrders'
import Reviews from './layout/Reviews'
import AdminDashboard from './layout/AdminDashboard'

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function NotFound({ t }) {
  const navigate = useNavigate()
  return (
    <div className="max-w-2xl mx-auto my-16 px-6 text-center animate-fade-in">
      <div className="text-6xl mb-5">🥬</div>
      <h1 className="text-3xl font-bold gradient-text mb-3">404</h1>
      <p className="text-muted mb-8">{t('notfound.message')}</p>
      <button
        onClick={() => navigate('/')}
        className="px-8 py-3 rounded-full font-semibold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer btn-shine"
      >
        {t('checkout.backHome')}
      </button>
    </div>
  )
}

function App() {
  const [lang, setLang] = useState(() => readStorage('lang', 'en'))
  const [cart, setCart] = useState(() => {
    const saved = readStorage('cart', [])
    return Array.isArray(saved) ? saved : []
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [fontSize, setFontSize] = useState(() => readStorage('fontSize', 'medium'))
  const [user, setUser] = useState(() => readStorage('user', null))
  const [match, setMatch] = useState([])

  useEffect(() => {
    localStorage.setItem('lang', JSON.stringify(lang))
    document.documentElement.lang = lang === 'tc' ? 'zh-Hant' : lang === 'sc' ? 'zh-Hans' : 'en'
  }, [lang])

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('fontSize', JSON.stringify(fontSize))
  }, [fontSize])

  const fontSizeMap = { small: '14px', medium: '16px', large: '18px', xlarge: '20px' }
  const appFontSize = fontSizeMap[fontSize] || '16px'

  const t = (key) => (translations[lang] && translations[lang][key]) || key

  return (
    <div className="min-h-screen bg-bg leading-relaxed flex flex-col" style={{ fontSize: appFontSize }}>
      <Header
        t={t}
        lang={lang}
        cart={cart}
        setLang={setLang}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        user={user}
        setUser={setUser}
      />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={
            <HomePage
              t={t}
              searchTerm={searchTerm}
              statusFilter={statusFilter}
              cart={cart}
              setCart={setCart}
              setStatusFilter={setStatusFilter}
            />
          } />
          <Route path="/product" element={<Product t={t} translations={translations} lang={lang}
            cart={cart} setCart={setCart} searchTerm={searchTerm}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter}
            match={match} setMatch={setMatch} user={user} />} />
          <Route path="/cart" element={<Cart t={t} lang={lang} cart={cart} setCart={setCart} />} />
          <Route path="/checkout" element={<Checkout t={t} lang={lang} cart={cart} setCart={setCart} user={user} setUser={setUser} />} />
          <Route path="/login" element={<Login t={t} setUser={setUser} />} />
          <Route path="/profile" element={<Profile t={t} lang={lang} user={user} setUser={setUser} />} />
          <Route path="/my-orders" element={<MyOrders t={t} lang={lang} user={user} />} />
          <Route path="/reviews" element={<Reviews t={t} lang={lang} user={user} />} />
          <Route path="/admin" element={<AdminDashboard t={t} lang={lang} user={user} />} />
          <Route path="/fontsize" element={<FontSize t={t} fontSize={fontSize} setFontSize={setFontSize} />} />
          <Route path="*" element={<NotFound t={t} />} />
        </Routes>
      </div>

      <Footer
        t={t}
        lang={lang}
        cart={cart}
        setLang={setLang} />
    </div>
  )
}

export default App
