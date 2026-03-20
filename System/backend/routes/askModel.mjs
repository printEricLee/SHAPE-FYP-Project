import OpenAI from 'openai';
import 'dotenv/config';

async function askModel(promptText, systemPrompt, options) {

    const cleanJsonResponse = (text) => {
        const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        return jsonMatch ? jsonMatch[0] : text;
    }

    const openai = new OpenAI({
        baseURL: "https://api.deepseek.com",
        apiKey: process.env.DEEPSEEK_API_KEY,
    });

    try {
        const completion = await openai.chat.completions.create({
            model: "deepseek-chat",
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
            },
        })
        const content = completion.choices[0].message.content;
        const cleanedContent = cleanJsonResponse(content);
        console.log('Result:', '\n' + '"' + cleanedContent + '"');

        return JSON.parse(cleanedContent)

    } catch (err) {

        console.error('OpenAI API Error:', err);

        throw new Error('Failed to generate response from OpenAI API');
    }
}

export default askModel;