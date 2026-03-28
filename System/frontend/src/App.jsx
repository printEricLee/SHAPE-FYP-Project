import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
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

function App() {
  const [lang, setLang] = useState('en')
  const [cart, setCart] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [fontSize, setFontSize] = useState('medium')
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
  const [match, setMatch] = useState([])

  const fontSizeMap = { small: '14px', medium: '16px', large: '18px', xlarge: '20px' }
  const appFontSize = fontSizeMap[fontSize] || '16px'

  const t = (key) => (translations[lang] && translations[lang][key]) || key

  return (
    <div className="min-h-screen bg-bg leading-relaxed" style={{ fontSize: appFontSize }}>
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
        <Route path="/product" element={<Product t={t} translations={translations} fontSize={fontSize} lang={lang}
          cart={cart} setCart={setCart} searchTerm={searchTerm}
          statusFilter={statusFilter} setStatusFilter={setStatusFilter}
          match={match} setMatch={setMatch} user={user} />} />
        <Route path="/cart" element={<Cart t={t} lang={lang} cart={cart} setCart={setCart} />} />
        <Route path="/checkout" element={<Checkout t={t} lang={lang} cart={cart} setCart={setCart} user={user} />} />
        <Route path="/login" element={<Login t={t} setUser={setUser} />} />
        <Route path="/profile" element={<Profile t={t} lang={lang} user={user} setUser={setUser} />} />
        <Route path="/my-orders" element={<MyOrders t={t} lang={lang} user={user} />} />
        <Route path="/reviews" element={<Reviews t={t} lang={lang} user={user} />} />
        <Route path="/admin" element={<AdminDashboard t={t} lang={lang} user={user} />} />
        <Route path="/fontsize" element={<FontSize t={t} fontSize={fontSize} setFontSize={setFontSize} />} />
      </Routes>

      <Footer
        t={t}
        lang={lang}
        cart={cart}
        setLang={setLang} />
    </div>
  )
}

export default App
