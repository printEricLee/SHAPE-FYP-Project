import { useMemo, useState } from 'react'

function Recipe({ match, setMatch, data = [], lang, t = (key) => key }) {
    const [open, setOpen] = useState(false)
    const [error, setError] = useState(null)
    const [recipes, setRecipes] = useState([])
    const [selectedRecipe, setSelectedRecipe] = useState(null)
    const [loading, setLoading] = useState(false)
    const [loadingSteps, setLoadingSteps] = useState(false)

    const selectedProducts = useMemo(() => data.filter(p => match.includes(p.product_id)), [data, match])

    const getLocalizedName = (product) => {
        if (lang === 'tc') return product.name_tc || product.name_sc || product.name_en
        if (lang === 'sc') return product.name_sc || product.name_tc || product.name_en
        return product.name_en || product.name_tc || product.name_sc
    }

    const ingredientNames = useMemo(
        () => selectedProducts.map(getLocalizedName).join(', '),
        [selectedProducts, lang]
    )

    const closeModal = () => { setError(null); setRecipes([]); setSelectedRecipe(null) }

    const buildRecipePrompts = () => ({
        system: t('recipe.prompt.list.system'),
        user: t('recipe.prompt.list.user').replace('{ingredientNames}', ingredientNames),
    })

    const buildStepPrompts = (recipeName) => ({
        system: t('recipe.prompt.steps.system'),
        user: t('recipe.prompt.steps.user')
            .replace('{recipeName}', recipeName)
            .replace('{ingredientNames}', ingredientNames),
    })

    const normalizeRecipeName = (name) => {
        if (typeof name !== 'string') return ''
        return name
            .trim()
            .replace(/^[-*•]\s*/, '')
            .replace(/^\d+[\.)、:：-]\s*/, '')
            .replace(/^['"「『]+|['"」』]+$/g, '')
            .trim()
    }

    const isMeaningfulRecipeName = (name) => {
        if (typeof name !== 'string') return false
        const normalized = name.trim()
        const compact = normalized.replace(/\s+/g, '')

        if (compact.length < 2) return false
        if (/^(.)\1{3,}$/u.test(compact)) return false
        if (/^[oO0。．\.,，\-*_\s]+$/.test(normalized)) return false
        if (/^[0-9０-９]+$/.test(compact)) return false
        return /[A-Za-z\u4e00-\u9fff]/.test(normalized)
    }

    const isMeaningfulStep = (step) => {
        if (typeof step !== 'string') return false
        const normalized = step.trim()
        const compact = normalized.replace(/\s+/g, '')

        if (normalized.length < 6) return false
        if (/^(.)\1{3,}$/u.test(compact)) return false
        if (/^[oO0。．\.、,，\-*\s]+$/.test(normalized)) return false
        return /[A-Za-z0-9\u4e00-\u9fff]/.test(normalized)
    }

    const askRecipe = async () => {
        setLoading(true)
        setError(null)
        setRecipes([])
        setSelectedRecipe(null)

        const { system: recipeSystemPrompt, user: recipePrompt } = buildRecipePrompts()

        try {
            const response = await fetch('/api/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    promptText: recipePrompt,
                    systemPrompt: recipeSystemPrompt,
                    options: { num_predict: 500 },
                }),
            })
            const parsed = await response.json()
            if (!response.ok || parsed?.status === 'error') {
                throw new Error(parsed?.err_message || t('recipe.errorFetch'))
            }
            const recipeList = parsed.recipes
            if (Array.isArray(recipeList) && recipeList.length > 0) {
                const cleanedRecipeNames = recipeList
                    .map(item => (typeof item === 'string' ? item : item?.name || ''))
                    .map(normalizeRecipeName)
                    .filter(isMeaningfulRecipeName)
                    .filter((name, index, list) => list.indexOf(name) === index)

                if (cleanedRecipeNames.length === 0) {
                    throw new Error(t('recipe.noRecipes'))
                }

                setRecipes(cleanedRecipeNames.map(name => ({ name })))
            } else {
                throw new Error(t('recipe.noRecipes'))
            }
        } catch (e) {
            setError(e?.message || t('recipe.errorFetch'))
        } finally {
            setLoading(false)
        }
    }

    const askStep = async (recipe) => {
        const recipeName = recipe.name
        setLoadingSteps(true)
        setError(null)
        setSelectedRecipe({ name: recipeName, steps: [] })

        const { system: stepSystemPrompt, user: stepPrompt } = buildStepPrompts(recipeName)

        try {
            const response = await fetch('/api/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    promptText: stepPrompt,
                    systemPrompt: stepSystemPrompt,
                    options: { num_predict: 2200 },
                }),
            })
            const parsed = await response.json()
            if (!response.ok || parsed?.status === 'error') {
                throw new Error(parsed?.err_message || t('recipe.errorSteps'))
            }
            if (parsed.steps && Array.isArray(parsed.steps)) {
                const cleanedSteps = parsed.steps
                    .map(step => (typeof step === 'string' ? step.trim() : ''))
                    .filter(isMeaningfulStep)

                if (cleanedSteps.length < 5) {
                    throw new Error(t('recipe.errorStepsQuality'))
                }

                setSelectedRecipe({
                    name: parsed.name || recipeName,
                    steps: cleanedSteps,
                    prep_time: parsed.prep_time,
                    ingredients_needed: parsed.ingredients_needed,
                    prep_foods: parsed.prep_foods,
                })
            } else {
                throw new Error(t('recipe.errorSteps'))
            }
        } catch (e) {
            setError(e?.message || t('recipe.errorSteps'))
            setSelectedRecipe(null)
        } finally {
            setLoadingSteps(false)
        }
    }

    return (
        <>
            {/* Floating Action Button */}
            <button
                onClick={() => setOpen(!open)}
                title={t('recipe.aiLabel')}
                className="fixed bottom-6 right-6 z-50 bg-gradient-to-br from-green-500 to-green-700 text-white w-14 h-14 rounded-full shadow-xl flex items-center justify-center cursor-pointer hover:scale-110 hover:shadow-2xl transition-all duration-200"
            >
                <img src='./cooking.png' alt="Recipe" className="w-8 h-8" />
                {match.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold shadow">
                        {match.length}
                    </span>
                )}
            </button>

            {/* Side Panel */}
            {open && (
                <div className="fixed bottom-24 right-6 z-50 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
                    <div className="bg-gradient-to-r from-green-600 to-green-500 px-4 py-3 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-white text-sm">{t('recipe.aiLabel')}</h3>
                            <p className="text-green-100 text-xs mt-0.5">{t('recipe.subtitle')}</p>
                        </div>
                        <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white text-xl leading-none">&times;</button>
                    </div>

                    <div className="p-4">
                        {selectedProducts.length === 0 ? (
                            <div className="py-6 text-center">
                                <div className="text-4xl mb-2">🥦</div>
                                <p className="text-gray-400 text-sm">{t('recipe.selectHint')}</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <div className="flex flex-wrap gap-1.5">
                                    {selectedProducts.map(p => (
                                        <span key={p.product_id} className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full border border-green-200">
                                            {getLocalizedName(p)}
                                            <button
                                                onClick={() => setMatch(prev => prev.filter(id => id !== p.product_id))}
                                                className="hover:text-red-500 ml-0.5 font-bold"
                                            >&times;</button>
                                        </span>
                                    ))}
                                </div>
                                <button
                                    onClick={askRecipe}
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-green-600 to-green-500 text-white py-2.5 rounded-xl font-bold text-sm hover:from-green-700 hover:to-green-600 transition-all disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed shadow-md shadow-green-200"
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            {t('recipe.loadingBtn')}
                                        </span>
                                    ) : (
                                        <span>✨ {t('recipe.findBtn')}</span>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Result Modal */}
            {(error || recipes.length > 0 || selectedRecipe) && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
                    <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl flex flex-col max-h-[88vh]">

                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-green-600 to-green-500 px-6 py-4 rounded-t-2xl flex items-center justify-between flex-shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-lg">
                                    {selectedRecipe ? '📋' : '🍽️'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-base leading-tight">
                                        {selectedRecipe ? selectedRecipe.name : t('recipe.modalTitle')}
                                    </h3>
                                    {!selectedRecipe && (
                                        <p className="text-green-100 text-xs truncate max-w-xs">{ingredientNames}</p>
                                    )}
                                </div>
                            </div>
                            <button onClick={closeModal} className="text-white/70 hover:text-white text-2xl leading-none flex-shrink-0">&times;</button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto p-5">

                            {/* Error State */}
                            {error && (
                                <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex gap-3">
                                    <span className="text-xl flex-shrink-0">⚠️</span>
                                    <div>
                                        <p className="text-red-700 text-sm font-medium">{error}</p>
                                        <button
                                            onClick={selectedRecipe ? () => askStep(selectedRecipe) : askRecipe}
                                            className="mt-2 text-xs text-red-500 hover:text-red-700 font-semibold underline"
                                        >
                                            {t('recipe.retryBtn')}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Recipe List */}
                            {!error && !selectedRecipe && recipes.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-3">
                                        {t('recipe.clickHint')}
                                    </p>
                                    {recipes.map((recipe, index) => (
                                        <button
                                            key={index}
                                            onClick={() => askStep(recipe)}
                                            className="w-full text-left p-4 rounded-xl border border-gray-100 hover:border-green-300 hover:bg-green-50 transition-all group flex items-center gap-3"
                                        >
                                            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-sm font-bold group-hover:bg-green-500 group-hover:text-white transition-colors">
                                                {index + 1}
                                            </span>
                                            <span className="font-medium text-gray-700 group-hover:text-green-800 text-sm flex-1">{recipe.name}</span>
                                            <span className="text-gray-300 group-hover:text-green-500 text-xl leading-none">›</span>
                                        </button>
                                    ))}
                                    <button
                                        onClick={askRecipe}
                                        disabled={loading}
                                        className="w-full mt-3 border-2 border-dashed border-gray-200 text-gray-500 py-2.5 rounded-xl text-sm font-semibold hover:border-green-300 hover:text-green-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <div className="w-3.5 h-3.5 border-2 border-gray-300 border-t-green-500 rounded-full animate-spin" />
                                                {t('recipe.loadingBtn')}
                                            </span>
                                        ) : `↺ ${t('recipe.regenerateBtn')}`}
                                    </button>
                                </div>
                            )}

                            {/* Steps View */}
                            {!error && selectedRecipe && (
                                loadingSteps ? (
                                    <div className="flex flex-col items-center py-12 gap-4">
                                        <div className="w-12 h-12 border-4 border-green-100 border-t-green-500 rounded-full animate-spin" />
                                        <p className="text-gray-400 text-sm animate-pulse">{t('recipe.loadingSteps')}</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {selectedRecipe.prep_time && (
                                            <div className="flex flex-wrap gap-2">
                                                <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-orange-100">
                                                    ⏱ {t('recipe.prepTime')}: {selectedRecipe.prep_time}
                                                </span>
                                            </div>
                                        )}

                                        

                                        {selectedRecipe.ingredients_needed && (
                                            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                                                <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-1">🛒 {t('recipe.ingredientsNeeded')}</p>
                                                <p className="text-amber-800 text-sm leading-relaxed">{selectedRecipe.ingredients_needed}</p>
                                            </div>
                                        )}

                                        <div>
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">📋 {t('recipe.stepsTitle')}</p>
                                            <ol className="space-y-3">
                                                {selectedRecipe.steps.map((step, index) => (
                                                    <li key={index} className="flex gap-3">
                                                        <span className="flex-shrink-0 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                                                            {index + 1}
                                                        </span>
                                                        <p className="text-gray-700 text-sm leading-relaxed">{step}</p>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    </div>
                                )
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="px-5 py-4 border-t bg-gray-50 rounded-b-2xl flex gap-2 flex-shrink-0">
                            {selectedRecipe && !loadingSteps && (
                                <button
                                    onClick={() => setSelectedRecipe(null)}
                                    className="flex-1 bg-white border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all"
                                >
                                    ← {t('recipe.backBtn')}
                                </button>
                            )}
                            <button
                                onClick={closeModal}
                                className="flex-1 bg-gradient-to-r from-green-600 to-green-500 text-white py-2.5 rounded-xl text-sm font-bold hover:from-green-700 hover:to-green-600 transition-all shadow-md shadow-green-200"
                            >
                                {t('recipe.closeBtn')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Recipe
