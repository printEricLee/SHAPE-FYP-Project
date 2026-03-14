import { useMemo, useState, useRef, useEffect } from 'react'
import { Ollama } from 'ollama/browser'

const ollama = new Ollama({ host: 'http://127.0.0.1:11434' })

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

    const ingredientNames = useMemo(() => selectedProducts.map(getLocalizedName).join(', '), [selectedProducts, lang])

    const languageMap = {
        en: 'English',
        tc: 'Traditional Chinese',
        sc: 'Simplified Chinese',
    }
    const outputLanguage = languageMap[lang] || 'English'
    const MODEL = 'llama3.2:1b'

    const cleanJsonResponse = (text) => {
        const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        return jsonMatch ? jsonMatch[0] : text;
    }

    async function askOllama(promptText, options = {}) {
        try {
            const res = await ollama.chat({
                model: MODEL,
                messages: [{ role: 'user', content: promptText }],
                format: 'json',
                stream: false,
                options: {
                    temperature: options.temperature ?? 0.3,
                    num_predict: options.num_predict ?? 1500,
                },
            })

            const content = cleanJsonResponse(res.message.content);
            return JSON.parse(content)
        } catch (err) {
            console.error('Ollama API Error:', err);
            throw err;
        }
    }

    const askRecipe = async () => {
        setLoading(true)
        setError(null)
        setRecipes([])
        setSelectedRecipe(null)

        const recipePrompt = `System: You are a professional chef who speaks ONLY ${outputLanguage}. Never use other languages.
            Based on these ingredients: ${ingredientNames}, suggest 5 recipes.
            Return ONLY a valid JSON object: {"recipes": ["Name 1", "Name 2", "Name 3", "Name 4", "Name 5"]}
            Strict Rules: No markdown, no conversational text, exactly 5 names.`

        try {
            const parsed = await askOllama(recipePrompt, { temperature: 0.4 });
            const recipeList = parsed.recipes || [];

            if (Array.isArray(recipeList) && recipeList.length > 0) {
                setRecipes(recipeList.map(name => ({ name: typeof name === 'string' ? name : (name.name || "Unknown Recipe") })))
            } else {
                throw new Error('Invalid recipe list format');
            }
        } catch (e) {
            setError(t('recipe.errorFetch') || 'Failed to generate recipes. Please check if Ollama is running.');
        } finally {
            setLoading(false)
        }

    }

    const askStep = async (recipe) => {
        const recipeName = recipe.name
        setLoadingSteps(true)
        setError(null)
        setSelectedRecipe({ name: recipeName, steps: [] })

        const stepPrompt = `You are a professional chef. 
                            Language Constraint: Use ONLY ${outputLanguage} for EVERYTHING. 
                            STRICT RULE: Do NOT use any English words in the steps.
                            
                            Recipe: ${recipeName}
                            Ingredients: ${ingredientNames}
                            
                            Return ONLY valid JSON: {
                                "name": "${recipeName}",
                                "prep_time": "string",
                                "steps": ["Step 1 in ${outputLanguage}", "Step 2 in ${outputLanguage}..."]
                            }
                            
                            Final Reminder: All content must be in ${outputLanguage}. No English allowed.`

        try {
            const parsed = await askOllama(stepPrompt, { temperature: 0.2 });
            if (parsed.steps && Array.isArray(parsed.steps)) {
                setSelectedRecipe({
                    name: parsed.name || recipeName,
                    steps: parsed.steps,
                    prepTime: parsed.prep_time
                })
            } else {
                throw new Error('Invalid steps format');
            }
        } catch (e) {
            setError(t('recipe.errorSteps') || 'Failed to load cooking steps.');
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
                className="fixed bottom-6 right-6 z-50 bg-green text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-2xl cursor-pointer hover:bg-green-dark hover:scale-110 transition-all"
            >
                <img src='./cooking.png' alt="Recipe" className="w-8 h-8" />
                {match.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                        {match.length}
                    </span>
                )}
            </button>

            {open && (
                <div className="fixed bottom-24 right-6 z-50 w-80 max-h-[60vh] bg-white rounded-xl shadow-2xl border border-border/50 flex flex-col animate-fade-in overflow-hidden">
                    <div className="flex items-center justify-between p-4 border-b bg-gray-50">
                        <h3 className="font-bold text-gray-800">{t('recipe.panelTitle')}</h3>
                        <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4">
                        {selectedProducts.length === 0 ? (
                            <p className="text-gray-400 text-sm text-center py-6">{t('recipe.selectHint')}</p>
                        ) : (
                            <>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {selectedProducts.map(p => (
                                        <span key={p.product_id} className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full border border-green-100">
                                            {getLocalizedName(p)}
                                            <button onClick={() => setMatch(prev => prev.filter(id => id !== p.product_id))} className="hover:text-red-500">&times;</button>
                                        </span>
                                    ))}
                                </div>
                                <button
                                    className="w-full bg-green text-white py-3 rounded-xl font-bold text-sm hover:bg-green-dark transition-all disabled:bg-gray-300 disabled:cursor-not-allowed"
                                    onClick={askRecipe}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            {t('recipe.loadingBtn')}
                                        </span>
                                    ) : t('recipe.findBtn')}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Result Modal */}
            {(error || recipes.length > 0 || selectedRecipe) && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl flex flex-col max-h-[80vh] animate-scale-in">
                        <div className="flex items-center justify-between p-5 border-b">
                            <h3 className="font-bold text-xl text-gray-800">
                                {selectedRecipe ? selectedRecipe.name : t('recipe.modalTitle')}
                            </h3>
                            <button onClick={() => { setError(null); setRecipes([]); setSelectedRecipe(null); }} className="text-2xl text-gray-400 hover:text-gray-600">&times;</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100">{error}</div>}

                            {!error && !selectedRecipe && recipes.length > 0 && (
                                <div className="grid gap-3">
                                    <p className="text-gray-500 text-sm mb-2">{t('recipe.clickHint')}</p>
                                    {recipes.map((recipe, index) => (
                                        <button
                                            key={index}
                                            onClick={() => askStep(recipe)}
                                            className="w-full text-left p-4 rounded-xl border border-gray-100 hover:border-green hover:bg-green-50 transition-all group"
                                        >
                                            <span className="font-medium text-gray-700 group-hover:text-green-700">{index + 1}. {recipe.name}</span>
                                        </button>
                                    ))}
                                    <button
                                        onClick={askRecipe}
                                        className="w-full mt-2 bg-yellow-400 text-white py-2 rounded-xl font-bold hover:bg-yellow-500 transition-all disabled:bg-gray-300 disabled:cursor-not-allowed"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                {t('recipe.loadingBtn') || 'Loading...'}
                                            </span>
                                        ) : (t('recipe.retryBtn') || 'Retry')}
                                    </button>
                                </div>
                            )}

                            {!error && selectedRecipe && (
                                loadingSteps ? (
                                    <div className="flex flex-col items-center py-12">
                                        <div className="w-10 h-10 border-4 border-green/20 border-t-green rounded-full animate-spin mb-4" />
                                        <p className="text-gray-500 animate-pulse">{t('recipe.loadingSteps')}</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {selectedRecipe.prepTime && (
                                            <div className="inline-block bg-orange-50 text-orange-700 text-xs font-bold px-3 py-1 rounded-md">
                                                ⏱ {selectedRecipe.prepTime}
                                            </div>
                                        )}
                                        <ol className="space-y-4">
                                            {selectedRecipe.steps.map((step, index) => (
                                                <li key={index} className="flex gap-4">
                                                    <span className="flex-shrink-0 w-6 h-6 bg-green text-white rounded-full flex items-center justify-center text-xs font-bold">{index + 1}</span>
                                                    <p className="text-gray-600 leading-relaxed">{step}</p>
                                                </li>
                                            ))}
                                        </ol>
                                    </div>
                                )
                            )}
                        </div>

                        <div className="p-5 border-t bg-gray-50 rounded-b-2xl flex gap-3">
                            {selectedRecipe && !loadingSteps && (
                                <button
                                    onClick={() => setSelectedRecipe(null)}
                                    className="flex-1 bg-white border border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all"
                                >
                                    {t('recipe.backBtn') || 'Back'}
                                </button>
                            )}
                            <button
                                onClick={() => { setError(null); setRecipes([]); setSelectedRecipe(null); }}
                                className="flex-1 bg-green text-white py-3 rounded-xl font-bold hover:bg-green-dark transition-all shadow-md shadow-green/20"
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