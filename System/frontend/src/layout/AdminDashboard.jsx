import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

function AdminDashboard({ t, user }) {
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState(null)
  const [ordersByStatus, setOrdersByStatus] = useState([])
  const [paymentStats, setPaymentStats] = useState([])
  const [categoryStats, setCategoryStats] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [productRatings, setProductRatings] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [recentReviews, setRecentReviews] = useState([])
  const [allOrders, setAllOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [orderPage, setOrderPage] = useState(0)
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [orderDetails, setOrderDetails] = useState({})
  const ORDERS_PER_PAGE = 8

  useEffect(() => {
    if (!user || user.role !== 'admin') navigate('/')
  }, [user, navigate])

  const fetchDashboard = useCallback(() => {
    if (!user || user.role !== 'admin') return
    setLoading(true)
    setFetchError(false)

    Promise.all([
      fetch('/api/stats/dashboard').then(r => r.json()),
      fetch('/api/stats/orders-by-status').then(r => r.json()),
      fetch('/api/stats/payments').then(r => r.json()),
      fetch('/api/stats/categories').then(r => r.json()),
      fetch('/api/stats/top-products').then(r => r.json()),
      fetch('/api/stats/product-ratings').then(r => r.json()),
      fetch('/api/orders/recent').then(r => r.json()),
      fetch('/api/reviews/recent').then(r => r.json()),
      fetch('/api/orders/details').then(r => r.json())
    ])
      .then(([dashJson, ordersJson, payJson, catJson, topJson, ratingsJson, recentOrdJson, recentRevJson, allOrdJson]) => {
        if (dashJson.status === 'success') setDashboard(dashJson.data)
        if (ordersJson.status === 'success') setOrdersByStatus(ordersJson.data || [])
        if (payJson.status === 'success') setPaymentStats(payJson.data || [])
        if (catJson.status === 'success') setCategoryStats(catJson.data || [])
        if (topJson.status === 'success') setTopProducts(topJson.data || [])
        if (ratingsJson.status === 'success') setProductRatings(ratingsJson.data || [])
        if (recentOrdJson.status === 'success') setRecentOrders(recentOrdJson.data || [])
        if (recentRevJson.status === 'success') setRecentReviews(recentRevJson.data || [])
        if (allOrdJson.status === 'success') setAllOrders((allOrdJson.data || []).sort((a, b) => new Date(b.order_date) - new Date(a.order_date)))
      })
      .catch(() => setFetchError(true))
      .finally(() => setLoading(false))
  }, [user])

  useEffect(() => { fetchDashboard() }, [fetchDashboard])

  const toggleOrderDetail = (orderId) => {
    if (expandedOrderId === orderId) { setExpandedOrderId(null); return }
    setExpandedOrderId(orderId)
    if (orderDetails[orderId]) return
    Promise.all([
      fetch(`/api/orders/${orderId}/items`).then(r => r.json()),
      fetch(`/api/orders/${orderId}/payment`).then(r => r.json()),
      fetch(`/api/orders/${orderId}/delivery`).then(r => r.json())
    ]).then(([itemsJson, payJson, delJson]) => {
      setOrderDetails(prev => ({
        ...prev,
        [orderId]: {
          items: itemsJson.status === 'success' ? itemsJson.data : [],
          payment: payJson.status === 'success' ? payJson.data : null,
          delivery: delJson.status === 'success' ? delJson.data : null
        }
      }))
    })
  }

  if (!user || user.role !== 'admin') return null

  const statusColor = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-green-100 text-green-700',
    failed: 'bg-red-100 text-red-700',
    in_transit: 'bg-blue-100 text-blue-700'
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto my-8 px-6">
        <p className="text-center text-muted py-16 text-lg">{t('profile.loading')}</p>
      </div>
    )
  }

  const stats = Array.isArray(dashboard) ? dashboard[0] : dashboard
  const tabs = [
    { key: 'overview', label: t('admin.overview'), icon: '📊' },
    { key: 'orders', label: t('admin.ordersTab'), icon: '📦' },
    { key: 'products', label: t('admin.productsTab'), icon: '🥬' },
    { key: 'reviews', label: t('admin.reviewsTab'), icon: '⭐' }
  ]

  const pagedOrders = allOrders.slice(orderPage * ORDERS_PER_PAGE, (orderPage + 1) * ORDERS_PER_PAGE)
  const totalPages = Math.ceil(allOrders.length / ORDERS_PER_PAGE)

  return (
    <div className="max-w-6xl mx-auto my-8 px-6 animate-fade-in">

      {/* ── Welcome Banner ── */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6 border border-border/20">
        <div className="h-24 bg-gradient-to-r from-green-dark via-green to-green-light relative">
          <div className="absolute inset-0 flex items-center justify-between px-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white text-2xl font-bold">
                {user.full_name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div className="text-white">
                <p className="text-sm opacity-80">{t('admin.welcome')},</p>
                <h1 className="text-xl font-bold">{user.full_name}</h1>
              </div>
            </div>
            <button onClick={fetchDashboard}
              className="px-4 py-2 bg-white/20 backdrop-blur text-white rounded-lg text-sm font-semibold hover:bg-white/30 transition-colors cursor-pointer flex items-center gap-2">
              🔄 {t('admin.refresh')}
            </button>
          </div>
        </div>
      </div>

      {fetchError && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          ⚠ {t('admin.fetchError')}
        </div>
      )}

      {/* ── Tab Navigation ── */}
      <div className="flex gap-1 bg-white rounded-xl shadow-sm p-1.5 mb-6 border border-border/20 overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === tab.key ? 'bg-green text-white shadow-sm' : 'text-muted hover:bg-bg hover:text-text'}`}>
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      {/* ══════════ OVERVIEW TAB ══════════ */}
      {activeTab === 'overview' && (
        <>
          {/* Overview Cards */}
          {stats && (
            <div className="grid grid-cols-4 gap-4 mb-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
              <StatCard icon="👥" label={t('admin.customers')} value={stats.total_customers || stats.customer_count || 0} color="bg-blue-50 text-blue-700" />
              <StatCard icon="🌾" label={t('admin.farmers')} value={stats.total_farmers || stats.farmer_count || 0} color="bg-amber-50 text-amber-700" />
              <StatCard icon="🥬" label={t('admin.products')} value={stats.total_products || stats.product_count || 0} color="bg-green-50 text-green-700" />
              <StatCard icon="📦" label={t('admin.totalOrders')} value={stats.total_orders || stats.order_count || 0} color="bg-purple-50 text-purple-700" />
              <StatCard icon="💰" label={t('admin.revenue')} value={`$${Number(stats.total_revenue || stats.revenue || 0).toLocaleString()}`} color="bg-green-50 text-green-700" />
              <StatCard icon="⏳" label={t('admin.pendingOrders')} value={stats.pending_orders || 0} color="bg-yellow-50 text-yellow-700" />
              <StatCard icon="🚚" label={t('admin.inTransit')} value={stats.in_transit_deliveries || stats.in_transit || 0} color="bg-blue-50 text-blue-700" />
              <StatCard icon="⭐" label={t('admin.reviews')} value={productRatings.length} color="bg-amber-50 text-amber-700" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-6 mb-6 max-lg:grid-cols-1">
            {/* Orders by Status */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-border/20">
              <h2 className="text-lg font-bold text-green-dark mb-4 flex items-center gap-2">
                <span>📋</span> {t('admin.ordersByStatus')}
              </h2>
              {ordersByStatus.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {ordersByStatus.map((s, i) => {
                    const total = ordersByStatus.reduce((sum, x) => sum + Number(x.count || x.order_count || 0), 0)
                    const pct = total > 0 ? ((Number(s.count || s.order_count || 0) / total) * 100).toFixed(0) : 0
                    return (
                      <div key={i} className="p-3 bg-bg rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColor[s.status] || 'bg-gray-100 text-gray-600'}`}>
                            {s.status?.replace('_', ' ')}
                          </span>
                          <div className="text-right">
                            <span className="font-bold text-lg">{s.count || s.order_count}</span>
                            <span className="text-muted text-sm ml-2">(${Number(s.total || s.total_amount || 0).toLocaleString()})</span>
                          </div>
                        </div>
                        <div className="w-full bg-border/30 rounded-full h-1.5">
                          <div className="bg-green h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
            </div>

            {/* Payment Stats */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-border/20">
              <h2 className="text-lg font-bold text-green-dark mb-4 flex items-center gap-2">
                <span>💳</span> {t('admin.paymentStats')}
              </h2>
              {paymentStats.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {paymentStats.map((p, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-bg rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold capitalize">{p.payment_method?.replace('_', ' ')}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor[p.status] || 'bg-gray-100 text-gray-600'}`}>
                          {p.status}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold">{p.count || p.transaction_count}</span>
                        <span className="text-muted text-sm ml-2">(${Number(p.total || p.total_amount || 0).toLocaleString()})</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-border/20">
            <h2 className="text-lg font-bold text-green-dark mb-4 flex items-center gap-2">
              <span>🕐</span> {t('admin.recentOrders')}
            </h2>
            {recentOrders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted text-xs uppercase">
                      <th className="text-left p-3">ID</th>
                      <th className="text-left p-3">{t('admin.customer')}</th>
                      <th className="text-left p-3">{t('admin.date')}</th>
                      <th className="text-center p-3">{t('admin.status')}</th>
                      <th className="text-right p-3">{t('admin.total')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.slice(0, 8).map(o => (
                      <tr key={o.order_id} className="border-t border-border/50 hover:bg-bg/50 transition-colors">
                        <td className="p-3 font-mono text-xs">#{o.order_id}</td>
                        <td className="p-3 font-medium">{o.customer_name || o.full_name || `User #${o.customer_id}`}</td>
                        <td className="p-3 text-muted">{new Date(o.order_date).toLocaleDateString()}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor[o.status] || 'bg-gray-100 text-gray-600'}`}>
                            {o.status?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-3 text-right font-semibold text-green-dark">${Number(o.total_amount || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
          </div>
        </>
      )}

      {/* ══════════ ORDERS TAB ══════════ */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-border/20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-green-dark flex items-center gap-2">
              <span>📦</span> {t('admin.allOrders')}
            </h2>
            <span className="text-sm text-muted">
              {t('admin.showing')} {pagedOrders.length} {t('admin.of')} {allOrders.length} {t('admin.orders')}
            </span>
          </div>
          {allOrders.length > 0 ? (
            <>
              <div className="flex flex-col gap-3">
                {pagedOrders.map(o => {
                  const isExpanded = expandedOrderId === o.order_id
                  const det = orderDetails[o.order_id]
                  return (
                    <div key={o.order_id} className="border border-border/40 rounded-xl overflow-hidden">
                      <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-bg/50 transition-colors max-sm:flex-col max-sm:gap-2 max-sm:items-start"
                        onClick={() => toggleOrderDetail(o.order_id)}>
                        <div className="flex items-center gap-3">
                          <span className="text-sm">{isExpanded ? '▼' : '▶'}</span>
                          <div>
                            <span className="font-bold text-green-dark">#{o.order_id}</span>
                            <span className="text-muted text-sm ml-3">{o.customer_name || `User #${o.customer_id}`}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-muted text-sm">{new Date(o.order_date).toLocaleDateString()}</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[o.status] || 'bg-gray-100 text-gray-600'}`}>
                            {o.status?.replace('_', ' ')}
                          </span>
                          {o.delivery_status && (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor[o.delivery_status] || 'bg-gray-100 text-gray-600'}`}>
                              🚚 {o.delivery_status?.replace('_', ' ')}
                            </span>
                          )}
                          <span className="font-bold text-green-dark">${Number(o.total_amount || 0).toLocaleString()}</span>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-border p-4 bg-bg/30">
                          {!det ? (
                            <p className="text-center text-muted py-4">{t('profile.loading')}</p>
                          ) : (
                            <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-1">
                              {/* Items */}
                              <div className="bg-white rounded-xl p-4">
                                <h4 className="font-semibold text-sm text-green-dark mb-2">🛒 {t('myorders.items')}</h4>
                                {det.items.length > 0 ? det.items.map(item => (
                                  <div key={item.order_item_id} className="flex justify-between py-1.5 text-xs border-b border-border/30 last:border-0">
                                    <span>{item.product_name || `#${item.product_id}`}</span>
                                    <span className="text-muted">{item.quantity} × ${item.unit_price}</span>
                                  </div>
                                )) : <p className="text-muted text-xs">{t('myorders.noItems')}</p>}
                              </div>
                              {/* Payment */}
                              <div className="bg-white rounded-xl p-4">
                                <h4 className="font-semibold text-sm text-green-dark mb-2">💳 {t('admin.paymentInfo')}</h4>
                                {det.payment && (Array.isArray(det.payment) ? det.payment : [det.payment]).map((pay, idx) => (
                                  <div key={idx} className="flex flex-col gap-1 text-xs">
                                    <div className="flex justify-between"><span className="text-muted">{t('myorders.paymentMethod')}</span><span className="capitalize font-medium">{pay.payment_method?.replace('_', ' ')}</span></div>
                                    <div className="flex justify-between"><span className="text-muted">{t('myorders.paymentStatus')}</span><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor[pay.status] || 'bg-gray-100 text-gray-600'}`}>{pay.status}</span></div>
                                    <div className="flex justify-between"><span className="text-muted">{t('myorders.amount')}</span><span className="font-semibold text-green-dark">${pay.amount}</span></div>
                                  </div>
                                ))}
                                {(!det.payment || (Array.isArray(det.payment) && det.payment.length === 0)) && <p className="text-muted text-xs">{t('myorders.noPayment')}</p>}
                              </div>
                              {/* Delivery */}
                              <div className="bg-white rounded-xl p-4">
                                <h4 className="font-semibold text-sm text-green-dark mb-2">🚚 {t('admin.deliveryInfo')}</h4>
                                {det.delivery ? (
                                  <div className="flex flex-col gap-1 text-xs">
                                    <div className="flex justify-between"><span className="text-muted">{t('myorders.deliveryStatus')}</span><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor[det.delivery.delivery_status] || 'bg-gray-100 text-gray-600'}`}>{det.delivery.delivery_status?.replace('_', ' ')}</span></div>
                                    <div className="flex justify-between"><span className="text-muted">{t('myorders.deliveryPartner')}</span><span className="font-medium">{det.delivery.delivery_partner || '—'}</span></div>
                                    <div className="flex justify-between"><span className="text-muted">{t('myorders.trackingNumber')}</span><span className="font-mono">{det.delivery.tracking_number || '—'}</span></div>
                                  </div>
                                ) : <p className="text-muted text-xs">{t('myorders.noDelivery')}</p>}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4">
                  <button onClick={() => setOrderPage(p => Math.max(0, p - 1))} disabled={orderPage === 0}
                    className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-bg text-muted hover:bg-border/30 transition-colors disabled:opacity-40 cursor-pointer">{t('admin.prev')}</button>
                  <span className="text-sm text-muted">{orderPage + 1} / {totalPages}</span>
                  <button onClick={() => setOrderPage(p => Math.min(totalPages - 1, p + 1))} disabled={orderPage >= totalPages - 1}
                    className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-bg text-muted hover:bg-border/30 transition-colors disabled:opacity-40 cursor-pointer">{t('admin.next')}</button>
                </div>
              )}
            </>
          ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
        </div>
      )}

      {/* ══════════ PRODUCTS TAB ══════════ */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
          {/* Category Breakdown */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-border/20">
            <h2 className="text-lg font-bold text-green-dark mb-4 flex items-center gap-2">
              <span>📂</span> {t('admin.categoryBreakdown')}
            </h2>
            {categoryStats.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted text-xs uppercase">
                    <th className="text-left pb-2">{t('admin.category')}</th>
                    <th className="text-right pb-2">{t('admin.productCount')}</th>
                    <th className="text-right pb-2">{t('admin.totalStock')}</th>
                    <th className="text-right pb-2">{t('admin.avgPrice')}</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryStats.map((c, i) => (
                    <tr key={i} className="border-t border-border/50">
                      <td className="py-2.5 font-semibold capitalize">{c.category || c.name || c.category_name}</td>
                      <td className="py-2.5 text-right">{c.product_count}</td>
                      <td className="py-2.5 text-right">{Number(c.total_stock || 0).toLocaleString()}</td>
                      <td className="py-2.5 text-right">${Number(c.average_price || c.avg_price || 0).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-border/20">
            <h2 className="text-lg font-bold text-green-dark mb-4 flex items-center gap-2">
              <span>🏆</span> {t('admin.topProducts')}
            </h2>
            {topProducts.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted text-xs uppercase">
                    <th className="text-left pb-2">#</th>
                    <th className="text-left pb-2">{t('profile.item')}</th>
                    <th className="text-right pb-2">{t('admin.qtySold')}</th>
                    <th className="text-right pb-2">{t('admin.totalSales')}</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((p, i) => (
                    <tr key={i} className="border-t border-border/50">
                      <td className="py-2.5">
                        <span className={`w-6 h-6 inline-flex items-center justify-center rounded-full text-xs font-bold ${i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                          {i + 1}
                        </span>
                      </td>
                      <td className="py-2.5 font-semibold">{p.name || p.name_en || p.product_name}</td>
                      <td className="py-2.5 text-right">{Number(p.total_quantity_sold || p.total_quantity || p.qty_sold || 0).toLocaleString()}</td>
                      <td className="py-2.5 text-right font-semibold text-green-dark">${Number(p.total_revenue || p.total_sales || p.revenue || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
          </div>
        </div>
      )}

      {/* ══════════ REVIEWS TAB ══════════ */}
      {activeTab === 'reviews' && (
        <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
          {/* Product Ratings */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-border/20">
            <h2 className="text-lg font-bold text-green-dark mb-4 flex items-center gap-2">
              <span>📊</span> {t('admin.productRatings')}
            </h2>
            {productRatings.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted text-xs uppercase">
                    <th className="text-left pb-2">{t('profile.item')}</th>
                    <th className="text-right pb-2">{t('admin.avgRating')}</th>
                    <th className="text-right pb-2">{t('admin.reviewCount')}</th>
                  </tr>
                </thead>
                <tbody>
                  {productRatings.map((p, i) => (
                    <tr key={i} className="border-t border-border/50">
                      <td className="py-2.5 font-semibold">{p.name || p.name_en || p.product_name}</td>
                      <td className="py-2.5 text-right">
                        <span className="text-yellow-400 mr-1">★</span>
                        {Number(p.average_rating || p.avg_rating || 0).toFixed(1)}
                      </td>
                      <td className="py-2.5 text-right">{p.review_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
          </div>

          {/* Recent Reviews */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-border/20">
            <h2 className="text-lg font-bold text-green-dark mb-4 flex items-center gap-2">
              <span>💬</span> {t('admin.recentReviews')}
            </h2>
            {recentReviews.length > 0 ? (
              <div className="flex flex-col gap-3">
                {recentReviews.slice(0, 8).map((r, i) => (
                  <div key={i} className="p-3 bg-bg rounded-xl border border-border/20">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm">{r.product_name || r.name_en}</span>
                      <span className="text-yellow-400 text-sm">
                        {[1, 2, 3, 4, 5].map(s => <span key={s}>{s <= r.rating ? '★' : '☆'}</span>)}
                      </span>
                    </div>
                    {r.comment && <p className="text-xs text-muted line-clamp-2 mb-1">{r.comment}</p>}
                    <p className="text-xs text-muted">
                      {r.customer_name || r.full_name} · {new Date(r.review_date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`rounded-xl p-5 border border-border/10 ${color}`}>
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="text-xs opacity-70 uppercase">{label}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
