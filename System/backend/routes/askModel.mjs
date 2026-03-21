import OpenAI from 'openai';
import 'dotenv/config';
import { tavily } from '@tavily/core';

async function searchInternet(query) {

    const client = tavily({apiKey: process.env.TANDEM_API_KEY});

    try {
        const response = await client.search(query, {
            includeAnswers: 'basic',
            searchDepth: 'advanced',
            includeRawContext: 'text',
            country: 'china'
        });
        return response.results.map(result => {
            return `Title: ${result.title}\nURL: ${result.url}\nSnippet: ${result.snippet}\n\n`;
        }).join('\n\n');
    } catch (err) {
        console.error('Tandem API Error:', err);
        return null;
    }
}

async function askModel(promptText, systemPrompt, options) {

    const cleanJsonResponse = (text) => {
        const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        return jsonMatch ? jsonMatch[0] : text;
    }

    const openai = new OpenAI({
        baseURL: "https://api.deepseek.com",
        apiKey: process.env.DEEPSEEK_API_KEY,
    });

    const searchResults = await searchInternet(promptText);
    if (searchResults != null) {
       promptText += `${systemPrompt}\n\nHere is reference information found from the web:\n${searchResults}`; 
    } else {
        promptText = promptText
    }
    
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
                stream: false,
            },
        })
        const content = completion.choices[0].message.content;
        const cleanedContent = cleanJsonResponse(content);
        // console.log('Result:', '\n' + '"' + cleanedContent + '"');
        // console.log('Search Results:', '\n' + '"' + searchResults + '"');\
        console.log('Prompt Text:', '\n' + '"' + promptText + '"');

        return JSON.parse(cleanedContent)

    } catch (err) {

        console.error('Deepseek API Error:', err);

        throw new Error('Failed to generate response from Deepseek API');
    }
}

export default askModel;