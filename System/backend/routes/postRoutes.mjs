import { createUser } from './Post/createUser.mjs';
import { createProduct } from './Post/createProduct.mjs';
import { createOrder } from './Post/createOrder.mjs';
import { createOrderItem } from './Post/createOrderItem.mjs';
import { checkoutOrder } from './Post/checkoutOrder.mjs';
import { createReview } from './Post/createReview.mjs';
import askModel from './askModel.mjs';

function setupPostRoutes(server, conn, message) {
    createUser(server, conn, message);
    createProduct(server, conn, message);
    createOrder(server, conn, message);
    createOrderItem(server, conn, message);
    checkoutOrder(server, conn, message);
    createReview(server, conn, message);
    
    server.post('/api/ask', async (req, res) => {
        const { promptText, systemPrompt, options } = req.body || {};

        if (typeof promptText !== 'string' || promptText.trim().length === 0) {
            res.send(message('error', 400, 'promptText is required and must be a non-empty string.'));
            return;
        }

        if (typeof systemPrompt !== 'string' || systemPrompt.trim().length === 0) {
            res.send(message('error', 400, 'systemPrompt is required and must be a non-empty string.'));
            return;
        }

        try {
            const result = await askModel(promptText, systemPrompt, options);
            res.json(result);
        } catch (err) {
            console.error('AI Model Error:', err);
            res.send(message('error', 500, 'Failed to fetch response from model: ' + err.message));
        }
    });
}

export { setupPostRoutes };
