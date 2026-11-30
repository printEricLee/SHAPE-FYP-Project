import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Checkout({ t, lang, cart, setCart, user, setUser }) {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [shipping, setShipping] = useState({ name: user?.full_name || '', phone: user?.phone || '', street: '', city: '', zip: '' })
  const [payment, setPayment] = useState({ method: 'credit_card', cardNumber: '', expiry: '', cvv: '', cardName: '' })
  const [processing, setProcessing] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const subtotal = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0)
  const shippingFee = subtotal >= 200 ? 0 : 30
  const total = subtotal + shippingFee

  if (cart.length === 0 && step !== 4) {
    return (
      <div className="max-w-2xl mx-auto my-16 px-6 text-center animate-fade-in">
        <div className="text-6xl mb-5">🛒</div>
        <p className="text-muted text-xl mb-2 font-semibold">{t('cart.empty')}</p>
        <p className="text-muted text-sm mb-8">Add some fresh produce to get started</p>
        <button onClick={() => navigate('/product')} className="px-8 py-3 rounded-full font-semibold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer btn-shine">{t('home.hero.cta')}</button>
      </div>
    )
  }

  const handlePlaceOrder = async () => {
    if (!user?.user_id) {
      alert(t('checkout.loginRequired'));
      navigate('/login');
      return;
    }

    setProcessing(true);

    try {
      // Pre-flight: fetch fresh stock and validate all cart items
      const stockRes = await fetch('/api/products');
      const stockData = await stockRes.json();
      if (stockRes.ok && stockData.status === 'success') {
        const stockMap = Object.fromEntries((stockData.data || []).map(p => [p.product_id, Number(p.stock_quantity ?? 0)]));
        const insufficient = cart.filter(item => (stockMap[item.product_id] ?? 0) < (item.qty || 1));
        if (insufficient.length > 0) {
          const names = insufficient.map(i => i[`name_${lang}`] || i.name_en).join(', ');
          alert(`${t('checkout.stockError')}: ${names}`);
          setProcessing(false);
          return;
        }
      }

      // Never persist full card details. Only keep a masked summary for the order snapshot.
      const safePayment = payment.method === 'credit_card'
        ? {
            method: payment.method,
            card_last4: payment.cardNumber.replace(/\s/g, '').slice(-4),
            cardName: payment.cardName
          }
        : { method: payment.method }

      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_id: user.user_id,
          shipping_address_id: user.address_id || undefined,
          shipping_address: {
            street: shipping.street.trim(),
            city: shipping.city.trim(),
            postal_code: shipping.zip.trim() || null,
            country: 'Hong Kong SAR'
          },
          total_amount: total,
          notes: JSON.stringify({
            shipping,
            payment: safePayment
          }),
          items: cart.map(item => ({
            product_id: item.product_id,
            quantity: item.qty || 1,
            unit_price: item.price
          }))
        }),
      });
      const data = await res.json();

      if (res.ok && data.status === 'success') {
        const createdOrderId = data?.data?.order?.order_id;
        if (!createdOrderId) {
          throw new Error('Order created but order_id is missing in API response.');
        }

        if (data?.data?.address_id && setUser) {
          const updatedUser = { ...user, address_id: data.data.address_id }
          localStorage.setItem('user', JSON.stringify(updatedUser))
          setUser(updatedUser)
        }

        setOrderId(createdOrderId);
        setCart([]);
        setStep(4);
      } else {
        alert(data.err_message || t('checkout.error'));
      }
    } catch (error) {
      console.error('Checkout Error:', error);
      alert(t('checkout.networkError') || 'Network error, please try again later.');
    } finally {
      setProcessing(false);
    }
  };

  const steps = [
    { n: 1, label: t('checkout.stepShipping'), icon: '📍' },
    { n: 2, label: t('checkout.stepPayment'), icon: '💳' },
    { n: 3, label: t('checkout.stepConfirm'), icon: '✅' }
  ]

  const inputCls = "w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"

  return (
    <div className="max-w-3xl mx-auto my-8 px-6 animate-fade-in">

      {/* Progress bar */}
      {step < 4 && (
        <div className="flex items-center justify-center gap-1 mb-10">
          {steps.map((s, i) => (
            <div key={s.n} className="flex items-center gap-1">
              <div className="flex flex-col items-center gap-1.5">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${step > s.n ? 'bg-green text-white shadow-md'
                  : step === s.n ? 'bg-gradient-to-br from-green to-green-dark text-white shadow-lg scale-110'
                    : 'bg-gray-100 text-muted'
                  }`}>
                  {step > s.n ? '✓' : s.icon}
                </div>
                <span className={`text-xs font-semibold max-sm:hidden transition-colors ${step >= s.n ? 'text-green-dark' : 'text-muted'}`}>{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div className={`w-16 h-1 rounded-full mx-2 transition-colors duration-300 max-sm:w-8 ${step > s.n ? 'bg-green' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Step 1: Shipping */}
      {step === 1 && (
        <div className="bg-white rounded-2xl shadow-sm p-8 animate-fade-in-up border border-border/20">
          <h2 className="text-xl font-bold gradient-text mb-7" style={{ fontFamily: "'Playfair Display', serif" }}>{t('checkout.shippingTitle')}</h2>
          <form onSubmit={e => { e.preventDefault(); setStep(2) }} className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">{t('checkout.name')}</label>
                <input type="text" required value={shipping.name} onChange={e => setShipping({ ...shipping, name: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">{t('checkout.phone')}</label>
                <input type="tel" required value={shipping.phone} onChange={e => setShipping({ ...shipping, phone: e.target.value })} className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-text mb-1.5">{t('checkout.street')}</label>
              <input type="text" required value={shipping.street} onChange={e => setShipping({ ...shipping, street: e.target.value })} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">{t('checkout.city')}</label>
                <input type="text" required value={shipping.city} onChange={e => setShipping({ ...shipping, city: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">{t('checkout.zip')}</label>
                <input type="text" value={shipping.zip} onChange={e => setShipping({ ...shipping, zip: e.target.value })} className={inputCls} />
              </div>
            </div>
            <div className="flex justify-between mt-4">
              <button type="button" onClick={() => navigate('/cart')} className="px-6 py-2.5 rounded-full font-semibold text-sm text-muted hover:text-text transition-colors cursor-pointer">{t('checkout.backToCart')}</button>
              <button type="submit" className="px-8 py-3 rounded-full font-bold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer btn-shine">{t('checkout.next')} →</button>
            </div>
          </form>
        </div>
      )}

      {/* Step 2: Payment */}
      {step === 2 && (
        <div className="bg-white rounded-2xl shadow-sm p-8 animate-fade-in-up border border-border/20">
          <h2 className="text-xl font-bold gradient-text mb-7" style={{ fontFamily: "'Playfair Display', serif" }}>{t('checkout.paymentTitle')}</h2>

          <div className="grid grid-cols-4 gap-3 mb-7 max-sm:grid-cols-2">
            {[
              { key: 'credit_card', icon: '💳', label: t('checkout.creditCard') },
              { key: 'payme', icon: '📱', label: 'PayMe' },
              { key: 'fps', icon: '🏦', label: 'FPS' },
              { key: 'cash', icon: '💵', label: t('checkout.cash') }
            ].map(m => (
              <button key={m.key}
                onClick={() => setPayment({ ...payment, method: m.key })}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 cursor-pointer transition-all text-sm font-semibold ${payment.method === m.key
                  ? 'border-green bg-green-light text-green-dark shadow-sm scale-[1.02]'
                  : 'border-border/60 text-muted hover:border-green/40 hover:bg-bg/50'
                  }`}>
                <span className="text-2xl">{m.icon}</span>
                {m.label}
              </button>
            ))}
          </div>

          {payment.method === 'credit_card' && (
            <form onSubmit={e => { e.preventDefault(); setStep(3) }} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">{t('checkout.cardNumber')}</label>
                <input type="text" required maxLength={19} placeholder="1234 5678 9012 3456"
                  value={payment.cardNumber}
                  onChange={e => {
                    const v = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim()
                    setPayment({ ...payment, cardNumber: v })
                  }}
                  className={`${inputCls} font-mono text-lg tracking-widest`} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">{t('checkout.cardName')}</label>
                <input type="text" required placeholder="CHAN TAI MAN" value={payment.cardName}
                  onChange={e => setPayment({ ...payment, cardName: e.target.value.toUpperCase() })}
                  className={`${inputCls} uppercase`} />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('checkout.expiry')}</label>
                  <input type="text" required maxLength={5} placeholder="MM/YY" value={payment.expiry}
                    onChange={e => {
                      let v = e.target.value.replace(/\D/g, '')
                      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2, 4)
                      setPayment({ ...payment, expiry: v })
                    }}
                    className={`${inputCls} font-mono`} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">CVV</label>
                  <input type="password" required maxLength={4} placeholder="•••" value={payment.cvv}
                    onChange={e => setPayment({ ...payment, cvv: e.target.value.replace(/\D/g, '') })}
                    className={`${inputCls} font-mono`} />
                </div>
              </div>
              <div className="flex justify-between mt-4">
                <button type="button" onClick={() => setStep(1)} className="px-6 py-2.5 rounded-full font-semibold text-sm text-muted hover:text-text transition-colors cursor-pointer">← {t('checkout.back')}</button>
                <button type="submit" className="px-8 py-3 rounded-full font-bold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer btn-shine">{t('checkout.next')} →</button>
              </div>
            </form>
          )}

          {payment.method !== 'credit_card' && (
            <div className="flex flex-col items-center gap-5">
              <div className="text-center p-8 bg-bg/60 rounded-2xl w-full border border-border/30">
                {payment.method === 'payme' && (
                  <>
                    <div className="text-5xl mb-3">📱</div>
                    <p className="font-bold text-lg mb-1">PayMe</p>
                    <p className="text-muted text-sm">{t('checkout.scanQR')}</p>
                    <div className="w-40 h-40 mx-auto my-4 bg-white border-2 border-border rounded-2xl flex items-center justify-center text-6xl shadow-inner">📷</div>
                    <p className="text-xs text-muted">{t('checkout.qrPlaceholder')}</p>
                  </>
                )}
                {payment.method === 'fps' && (
                  <>
                    <div className="text-5xl mb-3">🏦</div>
                    <p className="font-bold text-lg mb-1">FPS {t('checkout.transfer')}</p>
                    <p className="text-muted text-sm mb-4">{t('checkout.fpsInfo')}</p>
                    <div className="inline-block bg-white border border-border rounded-xl px-8 py-4 font-mono text-xl shadow-sm">FPS ID: 1234567</div>
                  </>
                )}
                {payment.method === 'cash' && (
                  <>
                    <div className="text-5xl mb-3">💵</div>
                    <p className="font-bold text-lg mb-1">{t('checkout.cashOnDelivery')}</p>
                    <p className="text-muted text-sm">{t('checkout.cashInfo')}</p>
                  </>
                )}
              </div>
              <div className="flex justify-between w-full mt-2">
                <button onClick={() => setStep(1)} className="px-6 py-2.5 rounded-full font-semibold text-sm text-muted hover:text-text transition-colors cursor-pointer">← {t('checkout.back')}</button>
                <button onClick={() => setStep(3)} className="px-8 py-3 rounded-full font-bold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer btn-shine">{t('checkout.next')} →</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="bg-white rounded-2xl shadow-sm p-8 animate-fade-in-up border border-border/20">
          <h2 className="text-xl font-bold gradient-text mb-7" style={{ fontFamily: "'Playfair Display', serif" }}>{t('checkout.confirmTitle')}</h2>

          <div className="mb-6 p-5 bg-bg/60 rounded-2xl border border-border/30">
            <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3 flex items-center gap-2">📍 {t('checkout.stepShipping')}</h3>
            <p className="font-semibold text-text">{shipping.name}</p>
            <p className="text-sm text-muted mt-1">{shipping.phone}</p>
            <p className="text-sm text-muted">{shipping.street}, {shipping.city} {shipping.zip}</p>
          </div>

          <div className="mb-6 p-5 bg-bg/60 rounded-2xl border border-border/30">
            <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3 flex items-center gap-2">💳 {t('checkout.stepPayment')}</h3>
            <p className="font-semibold">
              {payment.method === 'credit_card' && `💳 •••• •••• •••• ${payment.cardNumber.replace(/\s/g, '').slice(-4)}`}
              {payment.method === 'payme' && '📱 PayMe'}
              {payment.method === 'fps' && '🏦 FPS'}
              {payment.method === 'cash' && `💵 ${t('checkout.cashOnDelivery')}`}
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-4 flex items-center gap-2">🛒 {t('checkout.orderItems')}</h3>
            <div className="flex flex-col gap-3">
              {cart.map(item => (
                <div key={item.product_id} className="flex items-center justify-between py-3 px-4 bg-bg/40 rounded-xl border border-border/20">
                  <div className="flex items-center gap-3">
                    {item.image_url && <img src={item.image_url} alt="" className="w-12 h-12 rounded-xl object-cover shadow-sm" />}
                    <div>
                      <span className="font-semibold text-sm">{item[`name_${lang}`] || item.name_en}</span>
                      <span className="text-muted text-xs ml-2 bg-bg px-2 py-0.5 rounded-full">x{item.qty || 1}</span>
                    </div>
                  </div>
                  <span className="font-bold text-green-dark">${(item.price * (item.qty || 1)).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-border/40 pt-5 mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted">{t('cart.subtotal')}</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm mb-3">
              <span className="text-muted">{t('checkout.shipping')}</span>
              <span className={`font-semibold ${shippingFee === 0 ? 'text-green-dark' : ''}`}>{shippingFee === 0 ? t('checkout.free') : `$${shippingFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-border/30">
              <span className="font-bold text-lg">{t('checkout.total')}</span>
              <span className="text-2xl font-bold gradient-text">${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between">
            <button onClick={() => setStep(2)} className="px-6 py-2.5 rounded-full font-semibold text-sm text-muted hover:text-text transition-colors cursor-pointer">← {t('checkout.back')}</button>
            <button onClick={handlePlaceOrder} disabled={processing}
              className="px-10 py-3.5 rounded-full font-bold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 btn-shine text-base">
              {processing ? '⏳ ' + t('checkout.processing') : '🛒 ' + t('checkout.placeOrder')}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Success */}
      {step === 4 && (
        <div className="bg-white rounded-2xl shadow-sm p-16 text-center animate-fade-in-up border border-border/20">
          <div className="w-20 h-20 rounded-full bg-green-light flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">✅</span>
          </div>
          <h2 className="text-3xl font-bold gradient-text mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>{t('checkout.successTitle')}</h2>
          <p className="text-muted mb-2 text-lg">{t('checkout.successMsg')}</p>
          <p className="font-mono text-xl font-bold text-green-dark mb-10 bg-green-light/50 inline-block px-6 py-2 rounded-full">#{orderId}</p>
          <div className="flex justify-center gap-4">
            <button onClick={() => navigate('/')} className="px-8 py-3 rounded-full font-bold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer btn-shine">{t('checkout.backHome')}</button>
            {user && (
              <button onClick={() => navigate('/profile')} className="px-8 py-3 rounded-full font-semibold text-green-dark bg-green-light hover:bg-green-200 transition-colors cursor-pointer">{t('checkout.viewOrders')}</button>
            )}
          </div>
        </div>
      )}

    </div>
  )
}

export default Checkout
