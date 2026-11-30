import { useNavigate } from 'react-router-dom'

function Cart({ t, lang, cart, setCart }) {
  const navigate = useNavigate()

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item =>
      item.product_id === id
        ? { ...item, qty: Math.min(Math.max(1, (item.qty || 1) + delta), Number(item.stock_quantity ?? 9999)) }
        : item
    ))
  }

  const removeItem = (id) => {
    setCart(prev => prev.filter(item => item.product_id !== id))
  }

  const clearCart = () => setCart([])

  const subtotal = cart.reduce((sum, item) => sum + item.price * (item.qty || 1), 0)
  const shippingFee = subtotal >= 200 ? 0 : 30
  const itemCount = cart.reduce((s, i) => s + (i.qty || 1), 0)

  return (
    <div className="max-w-5xl mx-auto my-8 px-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <span className="text-3xl">🛒</span>
        <h1 className="text-2xl font-bold gradient-text" style={{fontFamily: "'Playfair Display', serif"}}>{t('cart.title')}</h1>
        {cart.length > 0 && (
          <span className="bg-green-light text-green-dark text-xs font-bold px-3 py-1 rounded-full">
            {itemCount} {t('myorders.itemsCount')}
          </span>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-16 text-center animate-fade-in-up">
          <div className="text-6xl mb-5">🛒</div>
          <p className="text-muted text-xl mb-2 font-semibold">{t('cart.empty')}</p>
          <p className="text-muted text-sm mb-8">Browse products and add items to your cart.</p>
          <button
            onClick={() => navigate('/product')}
            className="px-8 py-3 rounded-full font-semibold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer btn-shine"
          >
            {t('home.hero.cta')}
          </button>
        </div>
      ) : (
        <div className="flex gap-8 max-lg:flex-col">
          {/* Cart Items */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-bg/80">
                    <th className="text-left p-4 text-xs uppercase text-muted tracking-wider">{t('cart.product')}</th>
                    <th className="text-center p-4 text-xs uppercase text-muted tracking-wider">{t('cart.price')}</th>
                    <th className="text-center p-4 text-xs uppercase text-muted tracking-wider">{t('cart.qty')}</th>
                    <th className="text-right p-4 text-xs uppercase text-muted tracking-wider">{t('cart.subtotal')}</th>
                    <th className="p-4 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item, idx) => (
                    <tr key={item.product_id} className="border-b border-border/30 hover:bg-bg/30 transition-colors animate-fade-in-up" style={{animationDelay: `${idx * 0.05}s`}}>
                      <td className="p-4">
                        <div className="flex items-center gap-4">
                          {item.image_url && (
                            <img src={item.image_url} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0 shadow-sm" />
                          )}
                          <div>
                            <div className="font-semibold text-text">{item[`name_${lang}`] || item.name_en}</div>
                            <div className="text-muted text-xs mt-1 flex items-center gap-2">
                              {item[`unit_${lang}`] || item.unit || item.unit_en || ''}
                              {item.organic_certified && <span className="text-green-dark">🌿 Organic</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center font-semibold text-green-dark">${item.price}</td>
                      <td className="p-4">
                        <div className="flex flex-col items-center gap-1">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => updateQty(item.product_id, -1)}
                              className="w-8 h-8 rounded-full border border-border flex items-center justify-center cursor-pointer hover:bg-green-light hover:border-green transition-all text-base font-bold"
                            >−</button>
                            <span className="w-10 text-center font-bold text-base">{item.qty || 1}</span>
                            <button
                              onClick={() => updateQty(item.product_id, 1)}
                              disabled={(item.qty || 1) >= Number(item.stock_quantity ?? 9999)}
                              className="w-8 h-8 rounded-full border border-border flex items-center justify-center cursor-pointer hover:bg-green-light hover:border-green transition-all text-base font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                            >+</button>
                          </div>
                          {(item.qty || 1) >= Number(item.stock_quantity ?? 9999) && (
                            <span className="text-[10px] text-amber-600 font-semibold">{t('cart.stockLimit')}</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right font-bold text-green-dark text-base">
                        ${(item.price * (item.qty || 1)).toFixed(2)}
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => removeItem(item.product_id)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-white hover:bg-red-500 cursor-pointer transition-all text-sm"
                          title={t('cart.remove')}
                        >✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cart Summary */}
          <div className="w-full max-w-xs max-lg:max-w-full">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h3 className="font-bold text-lg text-text mb-5">Order Summary</h3>

              <div className="flex justify-between items-center mb-3 text-sm">
                <span className="text-muted">{t('cart.subtotal')}</span>
                <span className="font-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mb-4 text-sm">
                <span className="text-muted">Shipping</span>
                <span className={`font-semibold ${shippingFee === 0 ? 'text-green-dark' : ''}`}>
                  {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              {shippingFee > 0 && (
                <p className="text-xs text-muted mb-4 bg-green-light/50 rounded-lg p-2.5 text-center">
                  🚚 Free shipping on orders over $200
                </p>
              )}

              <div className="border-t border-border/50 pt-4 mb-5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg">Total</span>
                  <span className="text-2xl font-bold gradient-text">${(subtotal + shippingFee).toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 rounded-full font-bold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer btn-shine text-base mb-3"
              >
                {t('cart.checkout')}
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate('/product')}
                  className="flex-1 py-2.5 rounded-full font-semibold text-sm text-green-dark bg-green-light hover:bg-green-200 transition-colors cursor-pointer"
                >
                  {t('cart.continueShopping')}
                </button>
                <button
                  onClick={clearCart}
                  className="px-4 py-2.5 rounded-full font-semibold text-sm text-red-500 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                >
                  {t('cart.clear')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Cart