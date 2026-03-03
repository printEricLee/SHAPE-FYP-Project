import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function MyOrders({ t, lang, user }) {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [orderDetails, setOrderDetails] = useState({})

  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  // Fetch user's orders
  useEffect(() => {
    if (!user) return
    setLoading(true)
    fetch(`/api/customers/${user.user_id}/orders`)
      .then(r => r.json())
      .then(json => {
        if (json.status === 'success' && Array.isArray(json.data)) {
          setOrders(json.data.sort((a, b) => new Date(b.order_date) - new Date(a.order_date)))
        }
      })
      .catch(err => console.error('Failed to fetch orders:', err))
      .finally(() => setLoading(false))
  }, [user])

  // When an order is expanded, fetch its items, payment, and delivery
  const toggleOrder = (orderId) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null)
      return
    }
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
    <div className="max-w-5xl mx-auto my-8 px-6">
      <div className="bg-white rounded-2xl shadow-sm p-8">
        <h1 className="text-2xl font-bold text-green-dark mb-6">{t('myorders.title')}</h1>

        {loading ? (
          <p className="text-center text-muted py-8">{t('profile.loading')}</p>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-4">📦</p>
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

              return (
                <div key={order.order_id} className="border border-border rounded-xl overflow-hidden">
                  {/* Order Header — clickable */}
                  <div
                    className="flex items-center justify-between p-5 cursor-pointer hover:bg-bg/50 transition-colors max-sm:flex-col max-sm:gap-2 max-sm:items-start"
                    onClick={() => toggleOrder(order.order_id)}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{isExpanded ? '▼' : '▶'}</span>
                      <div>
                        <span className="font-bold text-green-dark">
                          {t('profile.order')} #{order.order_id}
                        </span>
                        <span className="text-muted text-sm ml-3">
                          {new Date(order.order_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[order.status] || 'bg-gray-100 text-gray-600'}`}>
                        {t(`profile.status.${order.status}`)}
                      </span>
                      <span className="font-bold text-green-dark text-lg">${order.total_amount}</span>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="border-t border-border p-5 bg-bg/30">
                      {!details ? (
                        <p className="text-center text-muted py-4">{t('profile.loading')}</p>
                      ) : (
                        <div className="flex flex-col gap-6">

                          {/* ── Order Items (order_items + products) ── */}
                          <div>
                            <h3 className="font-semibold text-green-dark mb-3 flex items-center gap-2">
                              <span>🛒</span> {t('myorders.items')}
                            </h3>
                            {details.items.length > 0 ? (
                              <div className="bg-white rounded-xl overflow-hidden">
                                <table className="w-full text-sm">
                                  <thead>
                                    <tr className="border-b border-border text-muted text-xs uppercase">
                                      <th className="text-left p-3">{t('profile.item')}</th>
                                      <th className="text-center p-3">{t('myorders.category')}</th>
                                      <th className="text-right p-3">{t('profile.qty')}</th>
                                      <th className="text-right p-3">{t('profile.unitPrice')}</th>
                                      <th className="text-right p-3">{t('profile.subtotal')}</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {details.items.map(item => (
                                      <tr key={item.order_item_id} className="border-t border-border/50">
                                        <td className="p-3 font-medium">{item.product_name || `Product #${item.product_id}`}</td>
                                        <td className="p-3 text-center text-muted">{item.category_name || '—'}</td>
                                        <td className="p-3 text-right">{item.quantity}</td>
                                        <td className="p-3 text-right">${item.unit_price}</td>
                                        <td className="p-3 text-right font-semibold">${item.subtotal}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <p className="text-muted text-sm">{t('myorders.noItems')}</p>
                            )}
                          </div>

                          {/* ── Payment Info (payments table) ── */}
                          <div>
                            <h3 className="font-semibold text-green-dark mb-3 flex items-center gap-2">
                              <span>💳</span> {t('myorders.payment')}
                            </h3>
                            {details.payment && (Array.isArray(details.payment) ? details.payment.length > 0 : true) ? (
                              <div className="bg-white rounded-xl p-4">
                                {(Array.isArray(details.payment) ? details.payment : [details.payment]).map((pay, idx) => (
                                  <div key={idx} className="grid grid-cols-2 gap-3 text-sm max-sm:grid-cols-1">
                                    <div>
                                      <span className="text-muted text-xs uppercase">{t('myorders.paymentMethod')}</span>
                                      <p className="font-semibold capitalize">{pay.payment_method?.replace('_', ' ')}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted text-xs uppercase">{t('myorders.paymentStatus')}</span>
                                      <p>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${paymentStatusColor[pay.status] || 'bg-gray-100 text-gray-600'}`}>
                                          {pay.status}
                                        </span>
                                      </p>
                                    </div>
                                    <div>
                                      <span className="text-muted text-xs uppercase">{t('myorders.amount')}</span>
                                      <p className="font-semibold text-green-dark">${pay.amount}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted text-xs uppercase">{t('myorders.paymentDate')}</span>
                                      <p>{pay.payment_date ? new Date(pay.payment_date).toLocaleString() : '—'}</p>
                                    </div>
                                    {pay.transaction_id && (
                                      <div className="col-span-2 max-sm:col-span-1">
                                        <span className="text-muted text-xs uppercase">{t('myorders.transactionId')}</span>
                                        <p className="font-mono text-xs">{pay.transaction_id}</p>
                                      </div>
                                    )}
                                    {pay.notes && (
                                      <div className="col-span-2 max-sm:col-span-1">
                                        <span className="text-muted text-xs uppercase">{t('profile.notes')}</span>
                                        <p className="text-sm italic text-muted">{pay.notes}</p>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-muted text-sm bg-white rounded-xl p-4">{t('myorders.noPayment')}</p>
                            )}
                          </div>

                          {/* ── Delivery Tracking (deliveries + addresses) ── */}
                          <div>
                            <h3 className="font-semibold text-green-dark mb-3 flex items-center gap-2">
                              <span>🚚</span> {t('myorders.delivery')}
                            </h3>
                            {details.delivery && (Array.isArray(details.delivery) ? details.delivery.length > 0 : true) ? (
                              <div className="bg-white rounded-xl p-4">
                                {(Array.isArray(details.delivery) ? details.delivery : [details.delivery]).map((del, idx) => (
                                  <div key={idx} className="grid grid-cols-2 gap-3 text-sm max-sm:grid-cols-1">
                                    <div>
                                      <span className="text-muted text-xs uppercase">{t('myorders.deliveryStatus')}</span>
                                      <p>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${deliveryStatusColor[del.delivery_status] || 'bg-gray-100 text-gray-600'}`}>
                                          {del.delivery_status?.replace('_', ' ')}
                                        </span>
                                      </p>
                                    </div>
                                    <div>
                                      <span className="text-muted text-xs uppercase">{t('myorders.deliveryPartner')}</span>
                                      <p className="font-semibold">{del.delivery_partner || '—'}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted text-xs uppercase">{t('myorders.trackingNumber')}</span>
                                      <p className="font-mono text-xs">{del.tracking_number || '—'}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted text-xs uppercase">{t('myorders.estimatedDate')}</span>
                                      <p>{del.estimated_delivery_date ? new Date(del.estimated_delivery_date).toLocaleDateString() : '—'}</p>
                                    </div>
                                    {del.delivery_date && (
                                      <div>
                                        <span className="text-muted text-xs uppercase">{t('myorders.deliveredDate')}</span>
                                        <p className="text-green-dark font-semibold">{new Date(del.delivery_date).toLocaleDateString()}</p>
                                      </div>
                                    )}
                                    {del.delivery_address && (
                                      <div className="col-span-2 max-sm:col-span-1">
                                        <span className="text-muted text-xs uppercase">{t('myorders.deliveryAddress')}</span>
                                        <p>{del.delivery_address}</p>
                                      </div>
                                    )}
                                    {del.contact_phone && (
                                      <div>
                                        <span className="text-muted text-xs uppercase">{t('myorders.contactPhone')}</span>
                                        <p>{del.contact_phone}</p>
                                      </div>
                                    )}
                                    {del.notes && (
                                      <div className="col-span-2 max-sm:col-span-1">
                                        <span className="text-muted text-xs uppercase">{t('profile.notes')}</span>
                                        <p className="text-sm italic text-muted">{del.notes}</p>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-muted text-sm bg-white rounded-xl p-4">{t('myorders.noDelivery')}</p>
                            )}
                          </div>

                          {/* Order notes */}
                          {order.notes && (
                            <div className="bg-white rounded-xl p-4">
                              <span className="text-muted text-xs uppercase">{t('profile.notes')}</span>
                              <p className="text-sm italic mt-1">{order.notes}</p>
                            </div>
                          )}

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
    </div>
  )
}

export default MyOrders
