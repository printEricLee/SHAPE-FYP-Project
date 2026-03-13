import React, { useState } from 'react'

const UNIT_MAP = {
    kg: { tc: '公斤', sc: '公斤' },
    bunch: { tc: '扎', sc: '扎' },
    piece: { tc: '個', sc: '個' },
}

function AddItem({ onProductAdded, user, t }) {
    const [addItem, setAddItem] = useState(false)
    const langType = ['English', '繁體中文', '简体中文']
    const [activeLang, setActiveLang] = useState('en')
    const [category_id, setCategoryId] = useState('1')
    const [name_en, setNameEn] = useState('')
    const [name_tc, setNameTc] = useState('')
    const [name_sc, setNameSc] = useState('')
    const [description_en, setDescriptionEn] = useState('')
    const [description_tc, setDescriptionTc] = useState('')
    const [description_sc, setDescriptionSc] = useState('')
    const [price, setPrice] = useState('')
    const [stock_quantity, setStockQuantity] = useState('')
    const [unit, setUnit] = useState('kg')
    const [imageFile, setImageFile] = useState(null)
    const [organic_certified, setOrganicCertified] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const canAdd = user?.role === 'admin' || user?.role === 'farmer'

    function handleSubmit(e) {
        e.preventDefault()
        if (submitting) return
        setError('')
        setSuccess('')
        setSubmitting(true)

        const productData = {
            category_id: Number(category_id),
            name_en,
            name_tc,
            name_sc,
            description_en,
            description_tc,
            description_sc,
            price: Number(price),
            stock_quantity: stock_quantity ? Number(stock_quantity) : undefined,
            unit: unit,
            image_url: imageFile || null,
            organic_certified: organic_certified,
            created_by: user.user_id
        }

        console.log('Submitting Product Data:', productData) // Debug log

        fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        })
            .then(async res => {
                const data = await res.json()
                console.log('Create Product Response:', data)
                
                if (data.status == "error") {
                    throw new Error(data.message || 'Failed to create product')
                }
                
                setTimeout(() => {
                    setAddItem(false)
                        if (typeof onProductAdded === 'function') onProductAdded()
                        setSuccess('')
                    setNameEn('')
                    setNameTc('')
                    setNameSc('')
                    setDescriptionEn('')
                    setDescriptionTc('')
                    setDescriptionSc('')
                    setPrice('')
                    setStockQuantity('')
                    setUnit('kg')
                    setOrganicCertified(false)
                    setImageFile(null)
                }, 0)
            })
            .catch(err => {
                setError(err.message || 'Failed to connect to server')
            })
            .finally(() => setSubmitting(false))
    }

    if (!canAdd) return null

    return (
        <>
            <button onClick={() => setAddItem(true)} className="px-3 py-1 bg-green text-white rounded-md">+ Add Product</button>

            {addItem && (
                <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => setAddItem(false)}>
                    <div className="w-96 max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-border/50 flex flex-col animate-fade-in" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b border-border/40">
                            <h3 className="font-bold text-lg gradient-text">Add New Product</h3>
                            <button onClick={() => setAddItem(false)} className="text-muted hover:text-text text-xl cursor-pointer">✕</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 text-sm">
                            {success && (
                                <div className="mb-3 p-3 bg-green-50 border border-green-300 rounded-xl text-green-700 text-sm font-medium flex items-center gap-2 animate-fade-in">
                                    ✓ {success}
                                </div>
                            )}
                            {error && (
                                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
                                    ⚠ {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                                {/* Category Selection */}
                                <label className="flex flex-col gap-1 font-medium">
                                    {t('addItem.category')}
                                    <select
                                        value={category_id}
                                        onChange={(e) => setCategoryId(e.target.value)}
                                        className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                    >
                                        <option value="1">{t('home.filter.leafy')}</option>
                                        <option value="2">{t('home.filter.root')}</option>
                                        <option value="3">{t('home.filter.fruit')}</option>
                                    </select>
                                </label>

                                <div className="mb-2">
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => setActiveLang('en')} className={`px-3 py-1 rounded-md text-sm ${activeLang === 'en' ? 'bg-green text-white' : 'bg-bg text-muted'}`}>English</button>
                                        <button type="button" onClick={() => setActiveLang('tc')} className={`px-3 py-1 rounded-md text-sm ${activeLang === 'tc' ? 'bg-green text-white' : 'bg-bg text-muted'}`}>繁體中文</button>
                                        <button type="button" onClick={() => setActiveLang('sc')} className={`px-3 py-1 rounded-md text-sm ${activeLang === 'sc' ? 'bg-green text-white' : 'bg-bg text-muted'}`}>简体中文</button>
                                    </div>
                                </div>

                                {activeLang === 'en' && (
                                    <>
                                        <label className="flex flex-col gap-1 font-medium">
                                            English Name
                                            <input
                                                type="text"
                                                value={name_en}
                                                onChange={(e) => setNameEn(e.target.value)}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                                required
                                                placeholder="e.g. Tomato"
                                            />
                                        </label>

                                        <label className="flex flex-col gap-1 font-medium">
                                            Description (English)
                                            <textarea
                                                value={description_en}
                                                onChange={(e) => setDescriptionEn(e.target.value)}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                                placeholder="Short description"
                                            />
                                        </label>
                                    </>
                                )}

                                {activeLang === 'tc' && (
                                    <>
                                        <label className="flex flex-col gap-1 font-medium">
                                            中文名稱
                                            <input
                                                type="text"
                                                value={name_tc}
                                                onChange={(e) => setNameTc(e.target.value)}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                                placeholder="例如：番茄"
                                            />
                                        </label>

                                        <label className="flex flex-col gap-1 font-medium">
                                            描述 (中文)
                                            <textarea
                                                value={description_tc}
                                                onChange={(e) => setDescriptionTc(e.target.value)}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                                placeholder="簡短描述"
                                            />
                                        </label>
                                    </>
                                )}

                                {activeLang === 'sc' && (
                                    <>
                                        <label className="flex flex-col gap-1 font-medium">
                                            中文名称
                                            <input
                                                type="text"
                                                value={name_sc}
                                                onChange={(e) => setNameSc(e.target.value)}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                                placeholder="例如：番茄"
                                            />
                                        </label>

                                        <label className="flex flex-col gap-1 font-medium">
                                            描述 (中文)
                                            <textarea
                                                value={description_sc}
                                                onChange={(e) => setDescriptionSc(e.target.value)}
                                                className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                                placeholder="简短描述"
                                            />
                                        </label>
                                    </>
                                )}

                                {/* Price and Unit */}
                                <div className="grid grid-cols-2 gap-3">
                                    <label className="flex flex-col gap-1 font-medium">
                                        Price ($)
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={price}
                                            onChange={(e) => setPrice(e.target.value)}
                                            className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            required
                                            placeholder="0.00"
                                        />
                                    </label>

                                    <label className="flex flex-col gap-1 font-medium">
                                        Unit
                                        <select
                                            value={unit}
                                            onChange={(e) => setUnit(e.target.value)}
                                            className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            required
                                        >
                                            <option value="kg">kg 公斤</option>
                                            <option value="bunch">bunch 扎</option>
                                            <option value="piece">piece 個</option>
                                        </select>
                                    </label>
                                </div>

                                {/* Stock and Image */}
                                <div className="grid grid-cols-2 gap-3">
                                    <label className="flex flex-col gap-1 font-medium">
                                        Stock Quantity
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={stock_quantity}
                                            onChange={(e) => setStockQuantity(e.target.value)}
                                            className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                            placeholder="e.g. 100"
                                        />
                                    </label>

                                    <label className="flex flex-col gap-1 font-medium">
                                        Image File
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setImageFile(e.target.files[0])}
                                            value={imageFile ? undefined : ''}
                                            className="border border-border rounded-lg px-3 py-2 font-normal focus:outline-none focus:border-green focus:ring-2 focus:ring-green/20"
                                        />
                                    </label>
                                </div>

                                {/* Organic Certification */}
                                <label className="flex items-center gap-3">
                                    <input 
                                        type="checkbox" 
                                        checked={organic_certified} 
                                        onChange={(e) => setOrganicCertified(e.target.checked)} 
                                        className="accent-green w-4 h-4" 
                                    />
                                    <span className="text-sm">{t('organic_certified')}</span>
                                </label>

                                <button
                                    type="submit"
                                    onClick={handleSubmit}
                                    disabled={submitting || !!success}
                                    className="w-full bg-green text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-green-dark transition-colors cursor-pointer disabled:opacity-50 mt-1"
                                >
                                    {submitting ? 'Adding...' : success ? 'Added!' : '+ Add Product'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default AddItem
