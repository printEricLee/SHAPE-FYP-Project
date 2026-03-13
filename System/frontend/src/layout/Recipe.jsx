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

    const languageMap = {
        en: 'English',
        tc: 'Traditional Chinese',
        sc: 'Simplified Chinese',
    }
    const outputLanguage = languageMap[lang]

    const MODEL = 'qwen3.5:2b'

    async function askOllama(promptText, options = {}) {
        const res = await fetch('/api/recipes/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: MODEL,
                prompt: promptText,
                options
            })
        })
        const json = await res.json()
        if (!res.ok || json.status !== 'success') {
            throw new Error(json.err_message || 'Failed to connect to recipe service.')
        }
        if (json.data?.parsed) return json.data.parsed
        if (json.data?.content) {
            const matchJson = json.data.content.match(/\{[\s\S]*\}/)
            if (matchJson) return JSON.parse(matchJson[0])
        }
        throw new Error('Unexpected response format.')
    }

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

    const askRecipe = async () => {
        setLoading(true)
        setResult(null)
        setRecipes([])
        setSelectedRecipe(null)
        try {
            const parsed = await askOllama(prompt, {
                temperature: 0.7,
                num_predict: 80
            })
            if (parsed.recipes && Array.isArray(parsed.recipes)) {
                setRecipes(parsed.recipes.map(name => ({ name })))
            } else {
                setResult('Unexpected response format.')
            }
        } catch (e) {
            console.error('askRecipe error:', e)
            setResult('Failed to fetch recipes. Please check if Ollama is running.')
        } finally {
            setLoading(false)
        }
    }

    const askStep = async (recipe) => {
        const recipeName = recipe.name
        setLoadingSteps(true)
        setSelectedRecipe({ name: recipeName, steps: [] })

        const stepPrompt = `You are a cooking assistant for a vegetable shopping app.
                        Use ONLY ${outputLanguage} in your answer.
                        Do not mix languages.
                        Ingredients: ${ingredientNames}
                        Selected recipe: ${recipeName}

                        Return ONLY valid JSON in this exact shape:
                        {"name":"${recipeName}","steps":["Step 1","Step 2","Step 3"]}

                        Rules:
                        1. Basic Information: Include prep time, cook time, serving size, and difficulty level in the first step or as separate items in the steps array.
                        2. Ingredient List: Please list precise weights or ratios (e.g., grams, ml, teaspoons).
                        3. Detailed Steps:
                            Use a numbered list and start each step with an action verb (e.g., Mince, Sauté, Whisk).
                            Specify the required heat level (high, medium, low) and estimated duration for each step.
                            Include key visual or olfactory cues (e.g., 'until onions are translucent,' 'until fragrant').
                            Chef's Tips: Provide 2-3 professional suggestions to enhance flavor or prevent common mistakes.
                        4. If ingredients are not enough, add one or two common ingredients.
                        5. No Markdown. No extra text outside JSON.`

        try {
            const parsed = await askOllama(stepPrompt, {
                temperature: 0.7,
                num_predict: 200
            })
            if (parsed.steps && Array.isArray(parsed.steps)) {
                setSelectedRecipe({ name: parsed.name || recipeName, steps: parsed.steps })
            } else {
                setSelectedRecipe(null)
                setResult('Unexpected response format for steps.')
            }
        } catch (e) {
            console.error('askStep error:', e)
            setSelectedRecipe(null)
            setResult('Failed to fetch recipe steps. Please try again.')
        } finally {
            setLoadingSteps(false)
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
                        <h3 className="font-bold text-lg">{t('recipe.panelTitle')}</h3>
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
                                <button
                                    className="w-full bg-green text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-green-dark transition-colors cursor-pointer disabled:opacity-50"
                                    onClick={() => askRecipe()}
                                    disabled={loading}
                                >
                                    {loading ? `${t('recipe.loadingBtn')}` : `${t('recipe.findBtn')}`}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {(result || recipes.length > 0 || selectedRecipe) && (
                <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-96 max-h-[70vh] bg-white rounded-md shadow-2xl border border-border/50 flex flex-col animate-fade-in">
                    <div className="flex items-center justify-between p-4 border-b border-border/40">
                        <h3 className="font-bold text-lg">
                            {selectedRecipe ? selectedRecipe.name : t('recipe.modalTitle')}
                        </h3>
                        <button
                            onClick={() => {
                                setResult(null)
                                setRecipes([])
                                setSelectedRecipe(null)
                            }}
                            className="text-muted hover:text-text text-xl cursor-pointer"
                        >&times;</button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 text-sm whitespace-pre-wrap">
                        {result && <p>{result}</p>}

                        {!result && !selectedRecipe && recipes.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-muted mb-2">{t('recipe.clickHint') || 'Click a recipe to view steps.'}</p>
                                {recipes.map((recipe, index) => (
                                    <button
                                        key={`${recipe.name}-${index}`}
                                        onClick={() => askStep(recipe)}
                                        disabled={loadingSteps}
                                        className="w-full text-left px-3 py-2 rounded-lg border border-border/40 hover:bg-green-light/40 transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                        {index + 1}. {recipe.name}
                                    </button>
                                ))}
                            </div>
                        )}

                        {!result && selectedRecipe && (
                            loadingSteps ? (
                                <p className="text-muted">{t('recipe.loadingSteps') || 'Loading recipe steps...'}</p>
                            ) : selectedRecipe.steps.length > 0 ? (
                                <ol className="list-decimal pl-5 space-y-2 whitespace-normal">
                                    {selectedRecipe.steps.map((step, index) => (
                                        <li key={`${selectedRecipe.name}-step-${index}`}>{step}</li>
                                    ))}
                                </ol>
                            ) : (
                                <p className="text-muted">{t('recipe.noSteps') || 'No steps available.'}</p>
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
                                    {t('recipe.backBtn') || 'Back'}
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
