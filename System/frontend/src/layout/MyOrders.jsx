import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const STATUS_STEPS = ['pending', 'confirmed', 'in_transit', 'delivered']

/**
 * Derive a combined progress index from both order status and delivery status.
 * DB orders.status: pending | confirmed | delivered | cancelled
 * DB deliveries.delivery_status: pending | in_transit | delivered
 */
function getProgressIndex(orderStatus, deliveryStatus) {
  if (orderStatus === 'delivered' || deliveryStatus === 'delivered') return 3
  if (deliveryStatus === 'in_transit') return 2
  if (orderStatus === 'confirmed') return 1
  return 0 // pending
}

function OrderProgress({ status, deliveryStatus, t }) {
  const isCancelled = status === 'cancelled'
  const currentIdx = isCancelled ? -1 : getProgressIndex(status, deliveryStatus)

  return (
    <div className="flex items-center gap-0 w-full my-4">
      {STATUS_STEPS.map((step, i) => {
        const isActive = !isCancelled && i <= currentIdx
        const isLast = i === STATUS_STEPS.length - 1
        return (
          <div key={step} className={`flex items-center ${isLast ? '' : 'flex-1'}`}>
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${isCancelled ? 'border-red-300 bg-red-50 text-red-400' : isActive ? 'border-green bg-green text-white' : 'border-border bg-white text-muted'}`}>
                {isCancelled ? '✕' : isActive ? '✓' : i + 1}
              </div>
              <span className={`text-xs mt-1 whitespace-nowrap ${isCancelled ? 'text-red-400' : isActive ? 'text-green-dark font-semibold' : 'text-muted'}`}>
                {t(`myorders.progress.${step}`)}
              </span>
            </div>
            {!isLast && (
              <div className={`flex-1 h-0.5 mx-1 mt-[-16px] transition-all ${!isCancelled && i < currentIdx ? 'bg-green' : 'bg-border/40'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function parseOrderNotes(notes) {
  if (!notes) return null
  try {
    const parsed = typeof notes === 'string' ? JSON.parse(notes) : notes
    if (!parsed || typeof parsed !== 'object') return null
    return {
      shipping: parsed.shipping || null,
      payment: parsed.payment || null
    }
  } catch {
    return null
  }
}

function MyOrders({ t, lang, user }) {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [orderDetails, setOrderDetails] = useState({})

  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  const fetchOrders = useCallback((silent = false) => {
    if (!user) return
    if (!silent) setLoading(true)
    else setRefreshing(true)
    fetch(`/api/customers/${user.user_id}/orders`)
      .then(r => r.json())
      .then(json => {
        if (json.status === 'success' && Array.isArray(json.data)) {
          setOrders(json.data.sort((a, b) => new Date(b.order_date) - new Date(a.order_date)))
        }
      })
      .catch(err => console.error('Failed to fetch orders:', err))
      .finally(() => { setLoading(false); setRefreshing(false) })
  }, [user])

  // Initial fetch
  useEffect(() => {
    fetchOrders(false)
  }, [fetchOrders])

  // Auto-refresh every 30 seconds to pick up status changes
  useEffect(() => {
    if (!user) return
    const interval = setInterval(() => fetchOrders(true), 30000)
    return () => clearInterval(interval)
  }, [fetchOrders, user])

  const toggleOrder = (orderId) => {
    if (expandedOrder === orderId) { setExpandedOrder(null); return }
    setExpandedOrder(orderId)
    if (orderDetails[orderId]) return
    Promise.all([
      fetch(`/api/orders/${orderId}/items`).then(r => r.json()),
      fetch(`/api/orders/${orderId}/payment`).then(r => r.json()),
      fetch(`/api/orders/${orderId}/delivery`).then(r => r.json())
    ])
      .then(([itemsJson, paymentJson, deliveryJson]) => {
        setOrderDetails(prev => ({
          ...prev,
          [orderId]: {
            items: itemsJson.status === 'success' ? itemsJson.data : [],
            payment: paymentJson.status === 'success' ? paymentJson.data : null,
            delivery: deliveryJson.status === 'success' ? deliveryJson.data : null
          }
        }))
      })
      .catch(err => console.error('Failed to fetch order details:', err))
  }

  if (!user) return null

  const statusColor = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700'
  }

  const paymentStatusColor = {
    pending: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    failed: 'bg-red-100 text-red-700'
  }

  const deliveryStatusColor = {
    pending: 'bg-yellow-100 text-yellow-700',
    in_transit: 'bg-blue-100 text-blue-700',
    delivered: 'bg-green-100 text-green-700'
  }

  return (
    <div className="max-w-5xl mx-auto my-8 px-6 animate-fade-in">

      {/* ── Header Banner (matches Profile style) ── */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6 border border-border/20">
        <div className="h-24 bg-gradient-to-r from-green-dark via-green to-green-light relative">
          <div className="absolute inset-0 flex items-center justify-between px-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white text-3xl">
                📦
              </div>
              <div className="text-white">
                <h1 className="text-xl font-bold">{t('myorders.title')}</h1>
                <p className="text-sm opacity-80">{orders.length} {t('myorders.itemsCount')}</p>
              </div>
            </div>
            <button
              onClick={() => fetchOrders(true)}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 hover:bg-white/30 text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              <span className={refreshing ? 'animate-spin inline-block' : ''}>🔄</span>
              {refreshing ? t('profile.loading') : t('myorders.refresh')}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 border border-border/20">
          <p className="text-center text-muted py-8">{t('profile.loading')}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 border border-border/20 text-center py-16">
          <p className="text-5xl mb-4">📦</p>
          <p className="text-muted text-lg mb-4">{t('myorders.noOrders')}</p>
          <button onClick={() => navigate('/product')}
            className="px-6 py-2.5 rounded-lg font-semibold text-white bg-green hover:bg-green-dark transition-colors cursor-pointer">
            {t('home.hero.cta')}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map(order => {
            const isExpanded = expandedOrder === order.order_id
            const details = orderDetails[order.order_id]
            const checkoutInfo = parseOrderNotes(order.notes)

            return (
              <div key={order.order_id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-border/20">
                {/* Order Header */}
                <div
                  className="flex items-center justify-between p-5 cursor-pointer hover:bg-bg/50 transition-colors max-sm:flex-col max-sm:gap-3 max-sm:items-start"
                  onClick={() => toggleOrder(order.order_id)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm ${isExpanded ? 'bg-green text-white' : 'bg-bg text-muted'} transition-colors`}>
                      {isExpanded ? '▼' : '▶'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-green-dark text-lg">
                          {t('profile.order')} #{order.order_id}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[order.status] || 'bg-gray-100 text-gray-600'}`}>
                          {t(`profile.status.${order.status}`)}
                        </span>
                      </div>
                      <p className="text-muted text-sm mt-0.5">
                        {t('myorders.orderPlaced')}: {new Date(order.order_date).toLocaleString()}
                        {order.delivery_status && (
                          <span className="ml-3">
                            🚚 {order.delivery_status?.replace('_', ' ')}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 max-sm:ml-14">
                    <span className="font-bold text-green-dark text-xl">${Number(order.total_amount || 0).toLocaleString()}</span>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-border">
                    {!details ? (
                      <p className="text-center text-muted py-6">{t('profile.loading')}</p>
                    ) : (
                      <div className="p-5">
                        {/* ── Order Progress Timeline ── */}
                        <div className="bg-bg/50 rounded-xl p-5 mb-5 border border-border/20">
                          <OrderProgress status={order.status} deliveryStatus={order.delivery_status} t={t} />
                        </div>

                        {/* ── Checkout Snapshot (from order.notes) ── */}
                        {checkoutInfo && (
                          <div className="bg-bg/30 rounded-xl p-4 mb-5 border border-border/20">
                            <h3 className="font-semibold text-green-dark mb-3 flex items-center gap-2 text-sm">
                              <span className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center text-sm">🧾</span>
                              {t('myorders.checkoutSnapshot')}
                            </h3>
                            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 text-sm">
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-muted text-xs uppercase">{t('myorders.orderPlaced')}</span>
                                  <span>{new Date(order.order_date).toLocaleString()}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-muted text-xs uppercase">{t('checkout.name')}</span>
                                  <span>{checkoutInfo.shipping?.name || '—'}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-muted text-xs uppercase">{t('checkout.phone')}</span>
                                  <span>{checkoutInfo.shipping?.phone || '—'}</span>
                                </div>
                              </div>
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-muted text-xs uppercase">{t('myorders.checkoutAddress')}</span>
                                  <span className="text-right">
                                    {checkoutInfo.shipping
                                      ? `${checkoutInfo.shipping.street || ''}, ${checkoutInfo.shipping.city || ''} ${checkoutInfo.shipping.zip || ''}`.trim().replace(/^,\s*/, '')
                                      : '—'}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-muted text-xs uppercase">{t('myorders.paymentMethod')}</span>
                                  <span className="capitalize">{checkoutInfo.payment?.method?.replace('_', ' ') || '—'}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-5">
                          {/* ── Order Items ── */}
                          <div>
                            <h3 className="font-semibold text-green-dark mb-3 flex items-center gap-2 text-sm">
                              <span className="w-7 h-7 rounded-full bg-green-50 flex items-center justify-center text-sm">🛒</span>
                              {t('myorders.items')}
                              <span className="text-xs text-muted font-normal">({details.items.length})</span>
                            </h3>
                            {details.items.length > 0 ? (
                              <div className="bg-bg/30 rounded-xl overflow-hidden border border-border/20">
                                <table className="w-full text-sm">
                                  <thead>
                                    <tr className="border-b border-border/40 text-muted text-xs uppercase bg-bg/50">
                                      <th className="text-left p-3">{t('profile.item')}</th>
                                      <th className="text-center p-3">{t('myorders.category')}</th>
                                      <th className="text-right p-3">{t('profile.qty')}</th>
                                      <th className="text-right p-3">{t('profile.unitPrice')}</th>
                                      <th className="text-right p-3">{t('profile.subtotal')}</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {details.items.map(item => (
                                      <tr key={item.order_item_id} className="border-t border-border/30 hover:bg-bg/50 transition-colors">
                                        <td className="p-3">
                                          <div className="flex items-center gap-3">
                                            {item.image_url && (
                                              <img src={item.image_url} alt="" className="w-10 h-10 rounded-lg object-cover bg-bg" />
                                            )}
                                            <span className="font-medium">{item.product_name || `Product #${item.product_id}`}</span>
                                          </div>
                                        </td>
                                        <td className="p-3 text-center">
                                          <span className="px-2 py-0.5 rounded-full bg-bg text-muted text-xs">{item.category || item.category_name || '—'}</span>
                                        </td>
                                        <td className="p-3 text-right">{item.quantity}{item.unit ? ` ${item.unit}` : ''}</td>
                                        <td className="p-3 text-right">${Number(item.unit_price || 0).toFixed(2)}</td>
                                        <td className="p-3 text-right font-semibold">${Number(item.subtotal || item.quantity * item.unit_price || 0).toFixed(2)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                  <tfoot>
                                    <tr className="border-t-2 border-border/40 bg-bg/50">
                                      <td colSpan="4" className="p-3 text-right font-semibold text-green-dark">{t('myorders.orderTotal')}</td>
                                      <td className="p-3 text-right font-bold text-green-dark text-lg">${Number(order.total_amount || 0).toFixed(2)}</td>
                                    </tr>
                                  </tfoot>
                                </table>
                              </div>
                            ) : (
                              <p className="text-muted text-sm bg-bg/30 rounded-xl p-4">{t('myorders.noItems')}</p>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">
                            {/* ── Payment Info ── */}
                            <div>
                              <h3 className="font-semibold text-green-dark mb-3 flex items-center gap-2 text-sm">
                                <span className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center text-sm">💳</span>
                                {t('myorders.payment')}
                              </h3>
                              {details.payment && (Array.isArray(details.payment) ? details.payment.length > 0 : true) ? (
                                <div className="bg-bg/30 rounded-xl p-4 border border-border/20">
                                  {(Array.isArray(details.payment) ? details.payment : [details.payment]).map((pay, idx) => (
                                    <div key={idx} className="flex flex-col gap-3 text-sm">
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.paymentMethod')}</span>
                                        <span className="font-semibold capitalize">{pay.payment_method?.replace('_', ' ')}</span>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.paymentStatus')}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${paymentStatusColor[pay.status] || 'bg-gray-100 text-gray-600'}`}>
                                          {pay.status}
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.amount')}</span>
                                        <span className="font-bold text-green-dark">${Number(pay.amount || 0).toFixed(2)}</span>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.paymentDate')}</span>
                                        <span>{pay.payment_date ? new Date(pay.payment_date).toLocaleString() : '—'}</span>
                                      </div>
                                      {pay.transaction_id && (
                                        <div className="flex items-center justify-between">
                                          <span className="text-muted text-xs uppercase">{t('myorders.transactionId')}</span>
                                          <span className="font-mono text-xs">{pay.transaction_id}</span>
                                        </div>
                                      )}
                                      {pay.notes && (
                                        <div className="pt-2 border-t border-border/30">
                                          <span className="text-muted text-xs uppercase">{t('profile.notes')}</span>
                                          <p className="text-sm italic text-muted mt-0.5">{pay.notes}</p>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                checkoutInfo?.payment ? (
                                  <div className="bg-bg/30 rounded-xl p-4 border border-border/20 text-sm">
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted text-xs uppercase">{t('myorders.paymentMethod')}</span>
                                      <span className="font-semibold capitalize">{checkoutInfo.payment.method?.replace('_', ' ') || '—'}</span>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-muted text-sm bg-bg/30 rounded-xl p-4 border border-border/20">{t('myorders.noPayment')}</p>
                                )
                              )}
                            </div>

                            {/* ── Delivery Tracking ── */}
                            <div>
                              <h3 className="font-semibold text-green-dark mb-3 flex items-center gap-2 text-sm">
                                <span className="w-7 h-7 rounded-full bg-amber-50 flex items-center justify-center text-sm">🚚</span>
                                {t('myorders.delivery')}
                              </h3>
                              {details.delivery && (Array.isArray(details.delivery) ? details.delivery.length > 0 : true) ? (
                                <div className="bg-bg/30 rounded-xl p-4 border border-border/20">
                                  {(Array.isArray(details.delivery) ? details.delivery : [details.delivery]).map((del, idx) => (
                                    <div key={idx} className="flex flex-col gap-3 text-sm">
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.deliveryStatus')}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${deliveryStatusColor[del.delivery_status] || 'bg-gray-100 text-gray-600'}`}>
                                          {del.delivery_status?.replace('_', ' ')}
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.deliveryPartner')}</span>
                                        <span className="font-semibold">{del.delivery_partner || '—'}</span>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.trackingNumber')}</span>
                                        <span className="font-mono text-xs">{del.tracking_number || '—'}</span>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.estimatedDate')}</span>
                                        <span>{del.estimated_delivery_date ? new Date(del.estimated_delivery_date).toLocaleDateString() : '—'}</span>
                                      </div>
                                      {del.delivery_date && (
                                        <div className="flex items-center justify-between">
                                          <span className="text-muted text-xs uppercase">{t('myorders.deliveredDate')}</span>
                                          <span className="text-green-dark font-semibold">{new Date(del.delivery_date).toLocaleDateString()}</span>
                                        </div>
                                      )}
                                      {del.delivery_address && (
                                        <div className="pt-2 border-t border-border/30">
                                          <span className="text-muted text-xs uppercase">{t('myorders.deliveryAddress')}</span>
                                          <p className="mt-0.5">{del.delivery_address}</p>
                                        </div>
                                      )}
                                      {del.contact_phone && (
                                        <div className="flex items-center justify-between">
                                          <span className="text-muted text-xs uppercase">{t('myorders.contactPhone')}</span>
                                          <span>{del.contact_phone}</span>
                                        </div>
                                      )}
                                      {del.notes && (
                                        <div className="pt-2 border-t border-border/30">
                                          <span className="text-muted text-xs uppercase">{t('profile.notes')}</span>
                                          <p className="text-sm italic text-muted mt-0.5">{del.notes}</p>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                checkoutInfo?.shipping ? (
                                  <div className="bg-bg/30 rounded-xl p-4 border border-border/20 text-sm">
                                    <div className="flex flex-col gap-2">
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.deliveryAddress')}</span>
                                        <span className="text-right">{`${checkoutInfo.shipping.street || ''}, ${checkoutInfo.shipping.city || ''} ${checkoutInfo.shipping.zip || ''}`.trim().replace(/^,\s*/, '') || '—'}</span>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span className="text-muted text-xs uppercase">{t('myorders.contactPhone')}</span>
                                        <span>{checkoutInfo.shipping.phone || '—'}</span>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-muted text-sm bg-bg/30 rounded-xl p-4 border border-border/20">{t('myorders.noDelivery')}</p>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyOrders
