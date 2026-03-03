import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Hero from '../component/Banner'

/* ------------------------------------------------------------------ */
/*  Home Page                                                          */
/* ------------------------------------------------------------------ */
function HomePage({ t, searchTerm, statusFilter, cart, setCart, setStatusFilter }) {
  const navigate = useNavigate()
  const categoryButtons = [
    { key: 'all', label: t('home.filter.all'), image: '/category/all.svg', statusFilter: 'all' },
    { key: 'leafy', label: t('home.filter.leafy'), image: '/category/leafy.svg', statusFilter: 'leafy' },
    { key: 'root', label: t('home.filter.root'), image: '/category/root.svg', statusFilter: 'root' },
    { key: 'fruit', label: t('home.filter.fruit'), image: '/category/fruit.svg', statusFilter: 'fruit' }
  ]

  return (
    <main>
      <Hero t={t} onBrowse={() => navigate('/product')} />

      {/* Category Section */}
      <section className="max-w-5xl mx-auto py-14 px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-text mb-2" style={{fontFamily: "'Playfair Display', serif"}}>
            {t('home.filter.title')}
          </h2>
          <div className="section-divider mt-3 mb-4" />
          <p className="text-muted text-sm">{t('home.hero.subtitle')}</p>
        </div>

        <div className="flex justify-center items-center gap-6 flex-wrap stagger-children">
          {categoryButtons.map((item) => (
            <button
              key={item.key}
              className="category-square-btn card-hover relative w-[160px] h-[160px] rounded-2xl bg-cover bg-center text-white overflow-hidden cursor-pointer shadow-md animate-fade-in-up"
              style={{ backgroundImage: `url('${item.image}')` }}
              onClick={() => {
                navigate('/product')
                setStatusFilter(item.statusFilter)
              }}
            >
              <span className="relative z-10 font-bold text-lg drop-shadow-lg tracking-wide">{item.label}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}

export default HomePage
