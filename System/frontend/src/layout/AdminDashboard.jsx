import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function AdminDashboard({ t, lang, user }) {
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState(null)
  const [ordersByStatus, setOrdersByStatus] = useState([])
  const [paymentStats, setPaymentStats] = useState([])
  const [categoryStats, setCategoryStats] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [productRatings, setProductRatings] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [recentReviews, setRecentReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || user.role !== 'admin') navigate('/')
  }, [user, navigate])

  useEffect(() => {
    if (!user || user.role !== 'admin') return
    setLoading(true)

    Promise.all([
      fetch('/api/stats/dashboard').then(r => r.json()),
      fetch('/api/stats/orders-by-status').then(r => r.json()),
      fetch('/api/stats/payments').then(r => r.json()),
      fetch('/api/stats/categories').then(r => r.json()),
      fetch('/api/stats/top-products').then(r => r.json()),
      fetch('/api/stats/product-ratings').then(r => r.json()),
      fetch('/api/orders/recent').then(r => r.json()),
      fetch('/api/reviews/recent').then(r => r.json())
    ])
      .then(([dashJson, ordersJson, payJson, catJson, topJson, ratingsJson, recentOrdJson, recentRevJson]) => {
        if (dashJson.status === 'success') setDashboard(dashJson.data)
        if (ordersJson.status === 'success') setOrdersByStatus(ordersJson.data || [])
        if (payJson.status === 'success') setPaymentStats(payJson.data || [])
        if (catJson.status === 'success') setCategoryStats(catJson.data || [])
        if (topJson.status === 'success') setTopProducts(topJson.data || [])
        if (ratingsJson.status === 'success') setProductRatings(ratingsJson.data || [])
        if (recentOrdJson.status === 'success') setRecentOrders(recentOrdJson.data || [])
        if (recentRevJson.status === 'success') setRecentReviews(recentRevJson.data || [])
      })
      .catch(err => console.error('Failed to fetch dashboard:', err))
      .finally(() => setLoading(false))
  }, [user])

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

  return (
    <div className="max-w-6xl mx-auto my-8 px-6">
      <h1 className="text-2xl font-bold text-green-dark mb-6">{t('admin.title')}</h1>

      {/* ── Overview Cards (users, products, orders) ── */}
      {stats && (
        <div className="grid grid-cols-4 gap-4 mb-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
          <StatCard icon="👥" label={t('admin.customers')} value={stats.customer_count || stats.customers || 0} color="bg-blue-50 text-blue-700" />
          <StatCard icon="🌾" label={t('admin.farmers')} value={stats.farmer_count || stats.farmers || 0} color="bg-amber-50 text-amber-700" />
          <StatCard icon="🥬" label={t('admin.products')} value={stats.product_count || stats.products || 0} color="bg-green-50 text-green-700" />
          <StatCard icon="📦" label={t('admin.totalOrders')} value={stats.order_count || stats.orders || 0} color="bg-purple-50 text-purple-700" />
          <StatCard icon="💰" label={t('admin.revenue')} value={`$${Number(stats.total_revenue || stats.revenue || 0).toLocaleString()}`} color="bg-green-50 text-green-700" />
          <StatCard icon="⏳" label={t('admin.pendingOrders')} value={stats.pending_orders || 0} color="bg-yellow-50 text-yellow-700" />
          <StatCard icon="🚚" label={t('admin.inTransit')} value={stats.in_transit_deliveries || stats.in_transit || 0} color="bg-blue-50 text-blue-700" />
          <StatCard icon="⭐" label={t('admin.reviews')} value={productRatings.length} color="bg-amber-50 text-amber-700" />
        </div>
      )}

      <div className="grid grid-cols-2 gap-6 mb-6 max-lg:grid-cols-1">

        {/* ── Orders by Status (orders table) ── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-green-dark mb-4">{t('admin.ordersByStatus')}</h2>
          {ordersByStatus.length > 0 ? (
            <div className="flex flex-col gap-3">
              {ordersByStatus.map((s, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-bg rounded-lg">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColor[s.status] || 'bg-gray-100 text-gray-600'}`}>
                    {s.status}
                  </span>
                  <div className="text-right">
                    <span className="font-bold text-lg">{s.count || s.order_count}</span>
                    <span className="text-muted text-sm ml-2">(${Number(s.total || s.total_amount || 0).toLocaleString()})</span>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
        </div>

        {/* ── Payment Stats (payments table) ── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-green-dark mb-4">{t('admin.paymentStats')}</h2>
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

      <div className="grid grid-cols-2 gap-6 mb-6 max-lg:grid-cols-1">

        {/* ── Category Stats (categories + products) ── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-green-dark mb-4">{t('admin.categoryBreakdown')}</h2>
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
                    <td className="py-2 font-semibold capitalize">{c.name || c.category_name}</td>
                    <td className="py-2 text-right">{c.product_count}</td>
                    <td className="py-2 text-right">{Number(c.total_stock || 0).toLocaleString()}</td>
                    <td className="py-2 text-right">${Number(c.avg_price || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
        </div>

        {/* ── Top Products (order_items + products) ── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-green-dark mb-4">{t('admin.topProducts')}</h2>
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
                    <td className="py-2 text-muted">{i + 1}</td>
                    <td className="py-2 font-semibold">{p.name_en || p.product_name}</td>
                    <td className="py-2 text-right">{Number(p.total_quantity || p.qty_sold || 0).toLocaleString()}</td>
                    <td className="py-2 text-right font-semibold text-green-dark">${Number(p.total_sales || p.revenue || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6 max-lg:grid-cols-1">

        {/* ── Product Ratings (reviews + products) ── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-green-dark mb-4">{t('admin.productRatings')}</h2>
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
                    <td className="py-2 font-semibold">{p.name_en || p.product_name}</td>
                    <td className="py-2 text-right">
                      <span className="text-yellow-400 mr-1">★</span>
                      {Number(p.avg_rating || 0).toFixed(1)}
                    </td>
                    <td className="py-2 text-right">{p.review_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
        </div>

        {/* ── Recent Reviews (reviews + users + products) ── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-green-dark mb-4">{t('admin.recentReviews')}</h2>
          {recentReviews.length > 0 ? (
            <div className="flex flex-col gap-3">
              {recentReviews.slice(0, 5).map((r, i) => (
                <div key={i} className="p-3 bg-bg rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm">{r.product_name || r.name_en}</span>
                    <span className="text-yellow-400 text-sm">
                      {[1, 2, 3, 4, 5].map(s => <span key={s}>{s <= r.rating ? '★' : '☆'}</span>)}
                    </span>
                  </div>
                  {r.comment && <p className="text-xs text-muted line-clamp-2">{r.comment}</p>}
                  <p className="text-xs text-muted mt-1">
                    {r.customer_name || r.full_name} · {new Date(r.review_date).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
        </div>
      </div>

      {/* ── Recent Orders (orders + users + deliveries) ── */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-bold text-green-dark mb-4">{t('admin.recentOrders')}</h2>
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
                {recentOrders.slice(0, 10).map(o => (
                  <tr key={o.order_id} className="border-t border-border/50">
                    <td className="p-3 font-mono text-xs">#{o.order_id}</td>
                    <td className="p-3">{o.customer_name || o.full_name || `User #${o.customer_id}`}</td>
                    <td className="p-3 text-muted">{new Date(o.order_date).toLocaleDateString()}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor[o.status] || 'bg-gray-100 text-gray-600'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="p-3 text-right font-semibold text-green-dark">${o.total_amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-muted text-sm">{t('admin.noData')}</p>}
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`rounded-xl p-5 ${color}`}>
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
