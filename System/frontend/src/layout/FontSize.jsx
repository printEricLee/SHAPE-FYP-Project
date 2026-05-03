import React from 'react'

const SIZES = [
  { key: 'small',  label: 'A',  css: '14px', desc: 'fontsize.small'  },
  { key: 'medium', label: 'A',  css: '16px', desc: 'fontsize.medium' },
  { key: 'large',  label: 'A',  css: '18px', desc: 'fontsize.large'  },
  { key: 'xlarge', label: 'A',  css: '20px', desc: 'fontsize.xlarge' },
]

function FontSize({ t, fontSize, setFontSize }) {
  return (
    <div className="max-w-3xl mx-auto my-10 px-6">
      <h1 className="text-3xl font-bold text-green-dark mb-2">{t('fontsize.title')}</h1>
      <p className="text-muted mb-8">{t('fontsize.subtitle')}</p>

      <div className="flex gap-4 flex-wrap mb-10">
        {SIZES.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`relative flex flex-col items-center justify-center gap-2 w-[130px] h-[120px] border-2 rounded-xl cursor-pointer transition-all hover:border-green hover:shadow-lg hover:-translate-y-0.5 ${fontSize === s.key ? 'border-green bg-green-light' : 'border-border bg-white'}`}
            onClick={() => setFontSize(s.key)}
          >
            <span className="font-bold text-text leading-none" style={{ fontSize: s.css }}>
              {s.label}
            </span>
            <span className="text-sm text-muted">{t(s.desc)}</span>
            {fontSize === s.key && <span className="absolute top-1.5 right-2 text-green-dark text-sm font-bold">✓</span>}
          </button>
        ))}
      </div>

      {/* Live preview */}
      <div>
        <h3 className="text-lg text-green-dark mb-3">{t('fontsize.preview')}</h3>
        <div
          className="bg-white border border-border rounded-xl p-6 leading-relaxed shadow-sm"
          style={{ fontSize: SIZES.find((s) => s.key === fontSize)?.css || '16px' }}
        >
          <p className="font-bold mb-2">
            {t('fontsize.sampleTitle')}
          </p>
          <p>{t('fontsize.sampleBody')}</p>
        </div>
      </div>
    </div>
  )
}

export default FontSize
