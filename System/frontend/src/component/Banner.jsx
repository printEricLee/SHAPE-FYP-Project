import { useState, useEffect } from 'react'

function Hero({ t, onBrowse }) {
    const heroImages = ['/banner/1.png', '/banner/2.png']
    const [currentIndex, setCurrentIndex] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % heroImages.length)
        }, 5000)

        return () => clearInterval(timer)
    }, [heroImages.length])

    return (
        <section className="relative flex items-center justify-center min-h-[420px] bg-gradient-to-br from-green-dark to-green text-white text-center overflow-hidden">
            {heroImages.map((img, index) => (
                <img
                    key={img}
                    src={img}
                    alt="Fresh vegetables"
                    className={`hero-slide ${index === currentIndex ? 'active' : ''}`}
                />
            ))}
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-green-dark/70" />
            
            {/* Decorative circles */}
            <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-green/20 blur-3xl" />
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />

            <div className="relative z-10 max-w-2xl mx-auto px-6 py-20">
                <p className="text-green-light/90 uppercase tracking-[0.25em] text-xs font-semibold mb-4 animate-fade-in">
                    🌿 Farm Fresh · Local Produce
                </p>
                <h1 className="text-5xl font-bold mb-4 leading-tight max-md:text-3xl animate-fade-in-up" style={{fontFamily: "'Playfair Display', serif"}}>
                    {t('home.hero.title')}
                </h1>
                <p className="text-lg opacity-85 mb-8 max-md:text-base animate-fade-in-up" style={{animationDelay: '0.15s'}}>
                    {t('home.hero.subtitle')}
                </p>
                <div className="flex items-center justify-center gap-3 animate-fade-in-up" style={{animationDelay: '0.3s'}}>
                    <button
                        onClick={onBrowse}
                        className="px-8 py-3 rounded-full font-semibold text-green-dark bg-white hover:bg-green-light transition-all shadow-lg hover:shadow-xl cursor-pointer btn-shine"
                    >
                        {t('home.hero.cta')}
                    </button>
                </div>
            </div>

            {/* Slide indicators */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {heroImages.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentIndex(i)}
                        className={`w-2.5 h-2.5 rounded-full cursor-pointer transition-all duration-300 ${i === currentIndex ? 'bg-white w-8' : 'bg-white/40 hover:bg-white/70'}`}
                    />
                ))}
            </div>
        </section>
    )
}

export default Hero