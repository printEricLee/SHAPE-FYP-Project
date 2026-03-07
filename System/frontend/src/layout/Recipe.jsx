// V2
import { useMemo, useState } from 'react'

function Recipe({ match, setMatch, data = [], lang, t = (key) => key }) {
    const [open, setOpen] = useState(false)
    const [result, setResult] = useState(null)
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

    const ingredientNames = useMemo(() => selectedProducts.map(getLocalizedName).join(', '), [selectedProducts, lang])

    const fetchRecipeSteps = async (recipeName) => {
        setLoadingSteps(true)
        setResult(null)

        try {
            const languageMap = {
                en: 'English',
                tc: 'Traditional Chinese',
                sc: 'Simplified Chinese',
            }
            const outputLanguage = languageMap[lang] || 'English'

            const stepPrompt = `You are a cooking assistant for a vegetable shopping app.
                                Use ONLY ${outputLanguage} in your answer.
                                Do not mix languages.
                                Ingredients: ${ingredientNames}
                                Selected recipe: ${recipeName}

                                Return ONLY valid JSON in this exact shape:
                                {"name":"${recipeName}","steps":["Step 1","Step 2","Step 3"]}

                                Rules:
                                1. Keep exactly 3 to 5 short practical steps.
                                2. If ingredients are not enough, add one or two common ingredients.
                                3. No Markdown. No extra text outside JSON.`

            const res = await fetch('/ai/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'gemma:2b',
                    prompt: stepPrompt,
                    format: 'json',
                    stream: false,
                    options: {
                        temperature: 0.2,
                        num_predict: 180,
                    },
                }),
            })

            if (!res.ok) {
                throw new Error(t('recipe.errorRequest'))
            }

            const resData = await res.json()
            const parsed = JSON.parse(String(resData.response || '{}').trim())
            const steps = Array.isArray(parsed?.steps)
                ? parsed.steps.filter(step => typeof step === 'string' && step.trim()).map(step => step.trim())
                : []

            if (steps.length === 0) {
                throw new Error('No valid steps returned.')
            }

            setRecipes(prev => prev.map(recipe => (recipe.name === recipeName ? { ...recipe, steps } : recipe)))
            setSelectedRecipe(prev => (prev && prev.name === recipeName ? { ...prev, steps } : prev))
        } catch (error) {
            console.error('Step fetch failed:', error)
            setResult(error?.message || t('recipe.errorNoService'))
        } finally {
            setLoadingSteps(false)
        }
    }

    const handleSelectRecipe = async (recipe) => {
        setSelectedRecipe(recipe)
        if (!recipe.steps || recipe.steps.length === 0) {
            await fetchRecipeSteps(recipe.name)
        }
    }

    const askOllama = async () => {
        setLoading(true)
        setResult(null)
        setRecipes([])
        setSelectedRecipe(null)
        try {
            const languageMap = {
                en: 'English',
                tc: 'Traditional Chinese',
                sc: 'Simplified Chinese',
            }
            const outputLanguage = languageMap[lang] || 'English'

            const prompt = `You are a cooking assistant for a vegetable shopping app.
                            Use ONLY ${outputLanguage} in your answer.
                            Do not mix languages.
                            Ingredients: ${ingredientNames}

                            Return ONLY valid JSON with this exact shape:
                            {"recipes":["Recipe name 1","Recipe name 2","Recipe name 3","Recipe name 4","Recipe name 5"]}

                            Rules:
                            1. Provide exactly 5 recipes.
                            2. Return recipe names only, no steps.
                            3. Keep each name short and practical.
                            4. If ingredients are not enough, still suggest practical recipes.
                            5. Translate ingredient names to ${outputLanguage}.
                            6. No Markdown. No extra text outside JSON.`

            const res = await fetch('/ai/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'gemma:2b',
                    prompt,
                    format: 'json',
                    stream: false,
                    options: {
                        temperature: 0.2,
                        num_predict: 90,
                    },
                }),
            })

            if (!res.ok) {
                throw new Error(t('recipe.errorRequest'))
            }

            const resData = await res.json()
            const parsed = JSON.parse(String(resData.response || '{}').trim())
            const parsedRecipes = Array.isArray(parsed?.recipes) ? parsed.recipes : []
            const normalizedRecipes = parsedRecipes
                .map(name => (typeof name === 'string' ? name.trim() : ''))
                .filter(Boolean)
                .map(name => ({ name, steps: [] }))
                .slice(0, 5)

            if (normalizedRecipes.length === 0) {
                throw new Error('No valid recipe names returned.')
            }

            setRecipes(normalizedRecipes)
        } catch (error) {
            console.error('Connection failed:', error)
            setResult(error?.message || t('recipe.errorNoService'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <button
                onClick={() => setOpen(!open)}
                className="fixed bottom-6 right-6 z-50 bg-green text-white w-14 h-14 rounded-md shadow-lg flex items-center justify-center text-2xl cursor-pointer hover:bg-green-dark hover:scale-110 transition-all"
                title="Recipe"
            >
                <img src='./cooking.png' alt="Recipe" className="w-9 h-9" />
                {match.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-md flex items-center justify-center font-bold">
                        {match.length}
                    </span>
                )}
            </button>

            {open && (
                <div className="fixed bottom-24 right-6 z-50 w-80 max-h-[60vh] bg-white rounded-md shadow-2xl border border-border/50 flex flex-col animate-fade-in">
                    <div className="flex items-center justify-between p-4 border-b border-border/40">
                        <h3 className="font-bold text-lg">{t('recipe.panelTitle')} </h3>
                        <button onClick={() => setOpen(false)} className="text-muted hover:text-text text-xl cursor-pointer">&times;</button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4">
                        {selectedProducts.length === 0 ? (
                            <p className="text-muted text-sm text-center py-6">{t('recipe.selectHint')}</p>
                        ) : (
                            <>
                                <p className="text-sm text-muted mb-3">{t('recipe.selectedLabel')}</p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {selectedProducts.map(p => (
                                        <span key={p.product_id} className="inline-flex items-center gap-1 bg-green-light text-green-dark text-xs font-semibold px-3 py-1.5 rounded-md">
                                            {getLocalizedName(p)}
                                            <button
                                                onClick={() => setMatch(prev => prev.filter(id => id !== p.product_id))}
                                                className="ml-1 hover:text-red-500 cursor-pointer"
                                            >&times;</button>
                                        </span>
                                    ))}
                                </div>
                                <button className="w-full bg-green text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-green-dark transition-colors cursor-pointer disabled:opacity-50"
                                    onClick={askOllama}
                                    disabled={loading}>
                                    {loading ? `${t('recipe.loadingBtn')}` : ` ${t('recipe.findBtn')}`}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {(result || recipes.length > 0) && (
                <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-96 max-h-[70vh] bg-white rounded-md shadow-2xl border border-border/50 flex flex-col animate-fade-in">
                    <div className="flex items-center justify-between p-4 border-b border-border/40">
                        <h3 className="font-bold text-lg">{selectedRecipe ? selectedRecipe.name : t('recipe.modalTitle')}</h3>
                        <button
                            onClick={() => {
                                setResult(null)
                                setRecipes([])
                                setSelectedRecipe(null)
                            }}
                            className="text-muted hover:text-text text-xl cursor-pointer"
                        ></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 text-sm whitespace-pre-wrap">
                        {result && <p>{result}</p>}

                        {!result && !selectedRecipe && (
                            <div className="space-y-2">
                                <p className="text-muted mb-2">Click one recipe name to view steps.</p>
                                {recipes.map((recipe, index) => (
                                    <button
                                        key={`${recipe.name}-${index}`}
                                        onClick={() => handleSelectRecipe(recipe)}
                                        className="w-full text-left px-3 py-2 rounded-lg border border-border/40 hover:bg-green-light/40 transition-colors cursor-pointer"
                                    >
                                        {index + 1}. {recipe.name}
                                    </button>
                                ))}
                            </div>
                        )}

                        {!result && selectedRecipe && (
                            loadingSteps ? (
                                <p className="text-muted">Loading recipe steps...</p>
                            ) : (
                                <ol className="list-decimal pl-5 space-y-2 whitespace-normal">
                                    {selectedRecipe.steps.map((step, index) => (
                                        <li key={`${selectedRecipe.name}-step-${index}`}>{step}</li>
                                    ))}
                                </ol>
                            )
                        )}
                    </div>
                    <div className="p-3 border-t border-border/40">
                        {selectedRecipe ? (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setSelectedRecipe(null)}
                                    className="w-1/2 bg-white border border-border/50 text-text py-2 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={() => {
                                        setResult(null)
                                        setRecipes([])
                                        setSelectedRecipe(null)
                                    }}
                                    className="w-1/2 bg-green text-white py-2 rounded-xl font-semibold text-sm hover:bg-green-dark transition-colors cursor-pointer"
                                >
                                    {t('recipe.closeBtn')}
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => {
                                    setResult(null)
                                    setRecipes([])
                                    setSelectedRecipe(null)
                                }}
                                className="w-full bg-green text-white py-2 rounded-xl font-semibold text-sm hover:bg-green-dark transition-colors cursor-pointer"
                            >
                                {t('recipe.closeBtn')}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </>
    )
}

export default Recipe