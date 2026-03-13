function createRecipeAsk(server, conn, message) {
    server.post('/api/recipes/ask', async (req, res) => {
        const { model, prompt, options } = req.body || {};

        if (!model || !prompt) {
            res.send(message('error', 400, 'Missing required fields: model, prompt'));
            res.end();
            return;
        }

        const ollamaTargets = [
            'http://ollama:11434/api/generate',
            'http://localhost:11434/api/generate'
        ];

        let lastError = null;
        const parseJson = (text) => {
            try {
                return text ? JSON.parse(text) : null;
            } catch {
                return null;
            }
        };

        const getFallbackModel = async (target) => {
            const tagsUrl = target.replace('/api/generate', '/api/tags');
            const tagsRes = await fetch(tagsUrl);
            if (!tagsRes.ok) return null;
            const tagsText = await tagsRes.text();
            const tagsJson = parseJson(tagsText);
            const models = Array.isArray(tagsJson?.models) ? tagsJson.models : [];
            if (models.length === 0) return null;
            return models[0].model || models[0].name || null;
        };

        const callGenerate = async (target, targetModel) => {
            const ollamaRes = await fetch(target, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: targetModel,
                    prompt,
                    options: options || {},
                    stream: false
                })
            });
            const responseText = await ollamaRes.text();
            return { ollamaRes, ollamaJson: parseJson(responseText) };
        };

        for (const target of ollamaTargets) {
            try {
                let { ollamaRes, ollamaJson } = await callGenerate(target, model);

                if (!ollamaJson) {
                    res.send(message('error', 502, 'Invalid response from Ollama service.'));
                    res.end();
                    return;
                }

                if (!ollamaRes.ok) {
                    const errMsg = String(ollamaJson.error || 'Ollama request failed.');
                    const needsFallbackModel = ollamaRes.status === 404 && /model.*not found/i.test(errMsg);
                    if (needsFallbackModel) {
                        const fallbackModel = await getFallbackModel(target);
                        if (fallbackModel && fallbackModel !== model) {
                            const retry = await callGenerate(target, fallbackModel);
                            ollamaRes = retry.ollamaRes;
                            ollamaJson = retry.ollamaJson;
                        }
                    }
                }

                if (!ollamaJson) {
                    res.send(message('error', 502, 'Invalid response from Ollama service.'));
                    res.end();
                    return;
                }

                if (!ollamaRes.ok) {
                    const errMsg = ollamaJson.error || 'Ollama request failed.';
                    res.send(message('error', ollamaRes.status, errMsg));
                    res.end();
                    return;
                }

                const content = (ollamaJson.response || '').trim();
                let parsed = null;
                if (content) {
                    let normalized = content;
                    if (normalized.startsWith('```')) {
                        normalized = normalized
                            .replace(/^```(?:json)?\s*/i, '')
                            .replace(/\s*```$/, '');
                    }
                    const matchJson = normalized.match(/\{[\s\S]*\}/);
                    const candidate = matchJson ? matchJson[0] : normalized;
                    try {
                        parsed = JSON.parse(candidate);
                    } catch {
                        parsed = null;
                    }
                }

                res.send(message('success', 200, null, { content, parsed }));
                res.end();
                return;
            } catch (err) {
                lastError = err;
            }
        }

        res.send(message('error', 503, `Failed to reach Ollama service: ${lastError?.message || 'Unknown error'}`));
        res.end();
    });
}

export { createRecipeAsk };
