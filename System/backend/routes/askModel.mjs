import { Ollama } from 'ollama';

const ollama = new Ollama({ host: process.env.OLLAMA_URL || 'http://ollama:11434' });

async function askModel(promptText, systemPrompt, options) {
    const modelName = process.env.MODEL_NAME || 'qwen2.5:7b';

    const cleanJsonResponse = (text) => {
        const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        return jsonMatch ? jsonMatch[0] : text;
    }
    
    try {

        const completion = await ollama.chat({
            model: modelName,
            messages: [
                {
                    role: 'system', content: systemPrompt
                },
                {
                    role: 'user', content: promptText
                }
            ],
            format: 'json',
            options: {
                temperature: 0.3,
                num_predict: options?.num_predict ?? 1500,
                stream: false,
            },
        })

        const content = completion.message.content;
        const cleanedContent = cleanJsonResponse(content);

        return JSON.parse(cleanedContent);

    } catch (err) {
        const reason = String(err?.message || err);
        console.error('Ollama API Error:', reason);

        if (reason.includes('not found') || reason.includes('model')) {
            throw new Error(`Model not available: ${modelName}. Please pull it in Ollama first.`);
        }

        if (reason.includes('ECONNREFUSED') || reason.includes('fetch failed')) {
            throw new Error('Cannot connect to Ollama service. Please ensure Ollama container is running.');
        }

        throw new Error(`Failed to generate recipe response: ${reason}`);
    }
}

export default askModel;