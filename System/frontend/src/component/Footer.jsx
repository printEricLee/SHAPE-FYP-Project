import React from 'react'
import { useNavigate } from 'react-router-dom'
import { translations } from '../i18n'

function Footer({ t, lang, setLang }) {
  const navigate = useNavigate()

  return (
    <footer className="bg-gradient-to-b from-[#1a2a1a] to-[#0f1a0f] text-gray-400 pt-14 px-6 pb-6 mt-16" role="contentinfo">
      <div className="max-w-7xl mx-auto">
        {/* Top section */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-8 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🥬</span>
              <span className="text-white font-bold text-lg">Vegetable Market</span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed mb-4">
              Fresh organic produce from local Hong Kong farms, delivered to your doorstep.
            </p>
            {/* <div className="flex gap-3">
              {['FB', 'IG', 'YT', 'LI'].map(s => (
                <a key={s} href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-green/30 flex items-center justify-center text-xs font-bold text-gray-400 hover:text-green transition-all">
                  {s}
                </a>
              ))}
            </div> */}
          </div>

          {/* Links */}
          <div>
            <h3 className="text-green font-bold text-sm uppercase tracking-wider mb-4">{t('footer.title')}</h3>
            <ul className="flex flex-col gap-2.5">
              <li><a href="#" className="text-gray-400 text-sm hover:text-green transition-colors">{t('footer.terms')}</a></li>
              <li><a href="#" className="text-gray-400 text-sm hover:text-green transition-colors">{t('footer.privacy')}</a></li>
              <li><a href="#" className="text-gray-400 text-sm hover:text-green transition-colors">{t('footer.return')}</a></li>
              <li><a href="#" className="text-gray-400 text-sm hover:text-green transition-colors">{t('footer.shipping')}</a></li>
            </ul>
          </div>

          {/* Settings */}
          <div>
            <h3 className="text-green font-bold text-sm uppercase tracking-wider mb-4">{t('footer.settings')}</h3>
            <a href="#" className="text-gray-400 text-sm hover:text-green transition-colors block mb-4" onClick={(e) => { e.preventDefault(); navigate('/fontsize'); }}>
              ⚙ {t('footer.fontsize')}
            </a>

            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">{t('footer.language')}</p>
            <div className="flex gap-1.5 items-center">
              {[
                { code: 'en', label: 'EN' },
                { code: 'tc', label: '繁' },
                { code: 'sc', label: '简' }
              ].map(l => (
                <button
                  key={l.code}
                  className={`px-3.5 py-1.5 rounded-full font-semibold text-xs cursor-pointer transition-all ${
                    lang === l.code
                      ? 'bg-green text-white shadow-sm'
                      : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
                  }`}
                  onClick={() => setLang(l.code)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-green font-bold text-sm uppercase tracking-wider mb-4">{t('footer.contact')}</h3>
            <div className="text-sm leading-7">
              <p className="font-bold text-white">{t('VMO.name')}</p>
              <p className="text-gray-500 text-xs">{t('VMO.address')}</p>
              <p className="mt-2">📞 (852) 8888 8888</p>
              <p>📠 (852) 8888 8888</p>
              <p className="mt-2">🌐 <a href="#" className="text-gray-400 hover:text-green transition-colors">www.fake.url.org</a></p>
              <p>✉ <a href="mailto:fake@fake.org" className="text-gray-400 hover:text-green transition-colors">fake@fake.org</a></p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="text-center pt-6 border-t border-white/10 text-xs text-gray-600">
          © {new Date().getFullYear()} Vegetable Market — All rights reserved
        </div>
      </div>
    </footer>
  )
}

export default Footer