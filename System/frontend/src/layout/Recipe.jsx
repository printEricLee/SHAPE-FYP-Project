import { useMemo, useState } from 'react'
import { Ollama } from 'ollama/browser'

const ollama = new Ollama({ host: 'http://127.0.0.1:11434' })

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

    const MODEL = 'llama3.2:1b'
    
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

            let content = res.message.content;

            // content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
            
            if (content.includes('```')) {
                content = content.replace(/```json|```/g, '').trim();
            }

            return JSON.parse(content)
        } catch (err) {
            console.error('Ollama 解析錯誤。原始內容:', err);
            throw new Error('Invalid JSON format from model');
        }
    }

    const askRecipe = async () => {
        setLoading(true)
        setResult(null)
        setRecipes([])
        setSelectedRecipe(null)

        const recipePrompt = `You are a professional chef. 
                                Use ONLY ${outputLanguage}.
                                Ingredients: ${ingredientNames}
                                Return ONLY a valid JSON object with this shape: {"recipes":["Recipe 1","Recipe 2","Recipe 3","Recipe 4","Recipe 5"]}
                                Rules:  1. Exactly 5 recipes
                                        2. Short names, no thinking process
                                        3. No extra text.`

        try {
            const parsed = await askOllama(recipePrompt, { temperature: 0.3, num_predict: 500 })
            
            const recipeList = parsed.recipes || parsed.recipe;
            
            if (recipeList && Array.isArray(recipeList)) {
                setRecipes(recipeList.map(name => ({ name: typeof name === 'string' ? name : (name.name || "Unknown Recipe") })))
            } else {
                setResult('Unexpected response format: Missing recipes array.')
            }
        } catch (e) {
            console.error('askRecipe error:', e)
            setResult('Failed to fetch recipes. Please ensure Ollama is running and model is loaded.')
        } finally {
            setLoading(false)
        }
    }

    const askStep = async (recipe) => {
        const recipeName = recipe.name
        setLoadingSteps(true)
        setSelectedRecipe({ name: recipeName, steps: [] })

        const stepPrompt = `You are a chef. Use ONLY ${outputLanguage}.
                        Selected recipe: ${recipeName}
                        Available Ingredients: ${ingredientNames}
                        Return ONLY valid JSON: {"name":"${recipeName}","steps":["Step 1...","Step 2..."]}
                        Rules:  1. Include prep time
                                2. Detailed weights
                                3. 3-5 cooking steps
                                4. No thinking process.`

        try {
            const parsed = await askOllama(stepPrompt, { temperature: 0.3, num_predict: 1500 })
            const steps = parsed.steps || parsed.instructions;
            
            if (steps && Array.isArray(steps)) {
                setSelectedRecipe({ name: parsed.name || recipeName, steps: steps })
            } else {
                setResult('Unexpected format for recipe steps.')
                setSelectedRecipe(null)
            }
        } catch (e) {
            console.error('askStep error:', e)
            setResult('Failed to fetch recipe steps.')
            setSelectedRecipe(null)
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
                                    onClick={askRecipe}
                                    disabled={loading}
                                >
                                    {loading ? t('recipe.loadingBtn') : t('recipe.findBtn')}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Result */}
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

                    <div className="flex-1 overflow-y-auto p-4 text-sm">
                        {result && <p className="text-red-500 bg-red-50 p-3 rounded-md">{result}</p>}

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
                                <div className="flex flex-col items-center py-10">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green mb-2"></div>
                                    <p className="text-muted">{t('recipe.loadingSteps') || 'Loading recipe steps...'}</p>
                                </div>
                            ) : selectedRecipe.steps.length > 0 ? (
                                <ol className="list-decimal pl-5 space-y-3 whitespace-normal">
                                    {selectedRecipe.steps.map((step, index) => (
                                        <li key={`${selectedRecipe.name}-step-${index}`} className="leading-relaxed">{step}</li>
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
                                    onClick={() => { setResult(null); setRecipes([]); setSelectedRecipe(null); }}
                                    className="w-1/2 bg-green text-white py-2 rounded-xl font-semibold text-sm hover:bg-green-dark transition-colors cursor-pointer"
                                >
                                    {t('recipe.closeBtn')}
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => { setResult(null); setRecipes([]); setSelectedRecipe(null); }}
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