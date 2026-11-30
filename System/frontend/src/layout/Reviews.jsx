import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function Reviews({ t, lang, user }) {
  const navigate = useNavigate()
  const [reviews, setReviews] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterRating, setFilterRating] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ product_id: '', rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitMsg, setSubmitMsg] = useState('')

  // Fetch all reviews with details + all products
  useEffect(() => {
    setLoading(true)
    Promise.all([
      fetch('/api/reviews/details').then(r => r.json()),
      fetch('/api/products').then(r => r.json())
    ])
      .then(([reviewsJson, productsJson]) => {
        if (reviewsJson.status === 'success' && Array.isArray(reviewsJson.data)) {
          setReviews(reviewsJson.data.sort((a, b) => new Date(b.review_date) - new Date(a.review_date)))
        }
        if (productsJson.status === 'success' && Array.isArray(productsJson.data)) {
          setProducts(productsJson.data)
        }
      })
      .catch(err => console.error('Failed to fetch reviews:', err))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    if (!formData.product_id || !formData.rating) return

    setSubmitting(true)
    setSubmitMsg('')

    fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_id: user.user_id,
        product_id: parseInt(formData.product_id),
        rating: parseInt(formData.rating),
        comment: formData.comment
      })
    })
      .then(r => r.json())
      .then(json => {
        if (json.status === 'success') {
          setSubmitMsg('success')
          setFormData({ product_id: '', rating: 5, comment: '' })
          setShowForm(false)
          // Re-fetch reviews
          fetch('/api/reviews/details').then(r => r.json()).then(j => {
            if (j.status === 'success' && Array.isArray(j.data)) {
              setReviews(j.data.sort((a, b) => new Date(b.review_date) - new Date(a.review_date)))
            }
          })
        } else {
          setSubmitMsg('error')
        }
      })
      .catch(() => setSubmitMsg('error'))
      .finally(() => setSubmitting(false))
  }

  const Stars = ({ rating }) => (
    <span className="text-lg tracking-wide">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={i <= rating ? 'text-yellow-400' : 'text-gray-300'}>★</span>
      ))}
    </span>
  )

  const filteredReviews = filterRating > 0
    ? reviews.filter(r => r.rating === filterRating)
    : reviews

  return (
    <div className="max-w-5xl mx-auto my-8 px-6">

      {/* Header & Controls */}
      <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
        <div className="flex items-center justify-between mb-6 max-sm:flex-col max-sm:gap-4">
          <h1 className="text-2xl font-bold text-green-dark">{t('reviews.title')}</h1>
          {user && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-5 py-2.5 rounded-lg font-semibold text-sm text-white bg-green hover:bg-green-dark transition-colors cursor-pointer"
            >
              {showForm ? t('reviews.cancel') : t('reviews.writeReview')}
            </button>
          )}
        </div>

        {/* Submit Review Form */}
        {showForm && user && (
          <form onSubmit={handleSubmit} className="bg-bg rounded-xl p-5 mb-6">
            <h3 className="font-semibold text-green-dark mb-4">{t('reviews.newReview')}</h3>
            <div className="grid grid-cols-2 gap-4 mb-4 max-sm:grid-cols-1">
              <div>
                <label className="text-xs text-muted uppercase mb-1 block">{t('reviews.selectProduct')}</label>
                <select
                  value={formData.product_id}
                  onChange={e => setFormData({ ...formData, product_id: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-border bg-white"
                >
                  <option value="">— {t('reviews.selectProduct')} —</option>
                  {products.map(p => (
                    <option key={p.product_id} value={p.product_id}>
                      {lang === 'tc' && p.name_tc ? p.name_tc : lang === 'sc' && p.name_sc ? p.name_sc : p.name_en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted uppercase mb-1 block">{t('reviews.rating')}</label>
                <div className="flex gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map(i => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: i })}
                      className={`text-2xl cursor-pointer ${i <= formData.rating ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-400 transition-colors`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mb-4">
              <label className="text-xs text-muted uppercase mb-1 block">{t('reviews.comment')}</label>
              <textarea
                value={formData.comment}
                onChange={e => setFormData({ ...formData, comment: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-border"
                placeholder={t('reviews.commentPlaceholder')}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg font-semibold text-sm text-white bg-green hover:bg-green-dark transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? t('profile.loading') : t('reviews.submit')}
            </button>
            {submitMsg === 'success' && (
              <span className="ml-3 text-green-dark font-semibold text-sm">✓ {t('reviews.submitSuccess')}</span>
            )}
            {submitMsg === 'error' && (
              <span className="ml-3 text-red-600 font-semibold text-sm">✗ {t('reviews.submitError')}</span>
            )}
          </form>
        )}

        {/* Rating Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-muted mr-1">{t('reviews.filterByRating')}:</span>
          <button
            onClick={() => setFilterRating(0)}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${filterRating === 0 ? 'bg-green text-white' : 'bg-bg text-text hover:bg-green-light'}`}
          >
            {t('reviews.all')}
          </button>
          {[5, 4, 3, 2, 1].map(r => (
            <button
              key={r}
              onClick={() => setFilterRating(r)}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${filterRating === r ? 'bg-green text-white' : 'bg-bg text-text hover:bg-green-light'}`}
            >
              {r} ★
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-2xl shadow-sm p-8">
        {loading ? (
          <p className="text-center text-muted py-8">{t('profile.loading')}</p>
        ) : filteredReviews.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-4">⭐</p>
            <p className="text-muted text-lg">{t('reviews.noReviews')}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredReviews.map(review => (
              <div key={review.review_id} className="border border-border rounded-xl p-5">
                <div className="flex items-start justify-between mb-3 max-sm:flex-col max-sm:gap-2">
                  <div>
                    <p className="font-bold text-green-dark">
                      {lang === 'tc' && review.product_name_tc ? review.product_name_tc
                        : lang === 'sc' && review.product_name_sc ? review.product_name_sc
                        : review.product_name || `Product #${review.product_id}`}
                    </p>
                    {(review.category_name || review.category) && (
                      <span className="text-xs text-muted bg-bg px-2 py-0.5 rounded-full mt-1 inline-block">
                        {review.category_name || review.category}
                      </span>
                    )}
                  </div>
                  <Stars rating={review.rating} />
                </div>

                {review.comment && (
                  <p className="text-sm mb-3 leading-relaxed">{review.comment}</p>
                )}

                <div className="flex items-center justify-between text-xs text-muted">
                  <span>
                    {t('reviews.by')} <span className="font-semibold text-text">{review.customer_name || review.full_name || 'Anonymous'}</span>
                  </span>
                  <span>{new Date(review.review_date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-muted">
          {t('reviews.showing')} {filteredReviews.length} {t('reviews.of')} {reviews.length} {t('reviews.reviewsLabel')}
        </div>
      </div>
    </div>
  )
}

export default Reviews
