import 'dotenv/config';
import { Ollama } from 'ollama'; 

const ollama = new Ollama({ host: process.env.OLLAMA_URL || 'http://ollama:11434' });

async function askModel(promptText, systemPrompt, options) {

    const cleanJsonResponse = (text) => {
        const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        return jsonMatch ? jsonMatch[0] : text;
    }
    
    try {

        const completion = await ollama.chat({
            model: "llama3",
            messages: [
                {
                    role: 'system', content: systemPrompt
                },
                {
                    role: 'user', content: promptText
                }
            ],
            options: {
                temperature: 0.7,
                num_predict: options.num_predict ?? 1500,
                stream: false,
            },
        })

        const content = completion.message.content;
        const cleanedContent = cleanJsonResponse(content);

        return JSON.parse(cleanedContent);

    } catch (err) {

        console.error('Deepseek API Error:', err);

        throw new Error('Failed to generate response from Deepseek API');
    }
}

export default askModel;