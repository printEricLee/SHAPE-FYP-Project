import { createUser } from './Post/createUser.mjs';
import { createProduct } from './Post/createProduct.mjs';
import { createOrder } from './Post/createOrder.mjs';
import { createOrderItem } from './Post/createOrderItem.mjs';
import { createPayment } from './Post/createPayment.mjs';
import { createDelivery } from './Post/createDelivery.mjs';
import { createReview } from './Post/createReview.mjs';
import { createRecipeAsk } from './Post/createRecipeAsk.mjs';
import askModel from './askModel.mjs';

function setupPostRoutes(server, conn, message) {
    createUser(server, conn, message);
    createProduct(server, conn, message);
    createOrder(server, conn, message);
    createOrderItem(server, conn, message);
    createPayment(server, conn, message);
    createDelivery(server, conn, message);
    createReview(server, conn, message);
    createRecipeAsk(server, conn, message);
    
    server.post('/api/ask', async (req, res) => {
        const { promptText, systemPrompt, options } = req.body;
        try {
            const result = await askModel(promptText, systemPrompt, options);
            res.json(result);
        } catch (err) {
            console.error('AI Model Error:', err);
            res.status(500).json({ error: 'Failed to fetch response from model', details: err.message });
        }
    });
}

export { setupPostRoutes };
