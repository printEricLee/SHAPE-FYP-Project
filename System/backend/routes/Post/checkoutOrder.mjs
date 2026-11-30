function checkoutOrder(server, conn, message) {
    server.post('/api/orders/checkout', async (req, res) => {
        const { customer_id, shipping_address_id, shipping_address, total_amount, notes, items } = req.body || {};

        const customerId = Number(customer_id);
        let addressId = Number(shipping_address_id);
        const totalAmount = Number(total_amount);
        const hasExistingAddress = Number.isInteger(addressId) && addressId > 0;

        const newAddress = {
            street: typeof shipping_address?.street === 'string' ? shipping_address.street.trim() : '',
            city: typeof shipping_address?.city === 'string' ? shipping_address.city.trim() : '',
            state: shipping_address?.state?.trim() || null,
            postal_code: shipping_address?.postal_code?.trim() || null,
            country: shipping_address?.country?.trim() || 'Hong Kong SAR'
        };

        if (!Number.isInteger(customerId) || customerId <= 0) {
            res.status(400).send(message('error', 400, 'A valid customer_id is required.'));
            return;
        }

        if (!hasExistingAddress && (!newAddress.street || !newAddress.city)) {
            res.status(400).send(message('error', 400, 'A valid shipping_address_id or shipping_address (street, city) is required.'));
            return;
        }

        if (!Number.isFinite(totalAmount) || totalAmount < 0) {
            res.status(400).send(message('error', 400, 'total_amount must be a non-negative number.'));
            return;
        }

        if (!Array.isArray(items) || items.length === 0) {
            res.status(400).send(message('error', 400, 'At least one order item is required.'));
            return;
        }

        const normalizedItems = [];
        for (const item of items) {
            const productId = Number(item?.product_id);
            const quantity = Number(item?.quantity);
            const unitPrice = Number(item?.unit_price);

            if (!Number.isInteger(productId) || productId <= 0) {
                res.status(400).send(message('error', 400, 'Each item needs a valid product_id.'));
                return;
            }
            if (!Number.isFinite(quantity) || quantity <= 0) {
                res.status(400).send(message('error', 400, 'Each item needs a quantity greater than 0.'));
                return;
            }
            if (!Number.isFinite(unitPrice) || unitPrice < 0) {
                res.status(400).send(message('error', 400, 'Each item needs a non-negative unit_price.'));
                return;
            }

            normalizedItems.push({ productId, quantity, unitPrice });
        }

        const client = await conn.connect();
        try {
            await client.query('BEGIN');

            const userCheck = await client.query('SELECT user_id FROM users WHERE user_id = $1;', [customerId]);
            if (userCheck.rowCount === 0) {
                const userError = new Error(`Customer #${customerId} does not exist.`);
                userError.statusCode = 400;
                throw userError;
            }

            let finalAddressId = hasExistingAddress ? addressId : null;
            if (!finalAddressId) {
                const addressResult = await client.query(
                    `INSERT INTO addresses (street, city, state, postal_code, country, user_id)
                     VALUES ($1, $2, $3, $4, $5, $6)
                     RETURNING address_id;`,
                    [newAddress.street, newAddress.city, newAddress.state, newAddress.postal_code, newAddress.country, customerId]
                );
                finalAddressId = addressResult.rows[0].address_id;

                await client.query(
                    'UPDATE users SET address_id = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2;',
                    [finalAddressId, customerId]
                );
            }

            const orderResult = await client.query(
                `INSERT INTO orders (customer_id, shipping_address_id, order_date, status, total_amount, notes)
                 VALUES ($1, $2, CURRENT_TIMESTAMP, 'pending', $3, $4)
                 RETURNING *;`,
                [customerId, finalAddressId, totalAmount, notes ?? null]
            );
            const order = orderResult.rows[0];

            const createdItems = [];
            for (const item of normalizedItems) {
                const stockResult = await client.query(
                    `UPDATE products
                     SET stock_quantity = stock_quantity - $1,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE product_id = $2 AND stock_quantity >= $1
                     RETURNING product_id;`,
                    [item.quantity, item.productId]
                );

                if (stockResult.rowCount === 0) {
                    const stockError = new Error(`Insufficient stock or invalid product #${item.productId}.`);
                    stockError.statusCode = 409;
                    throw stockError;
                }

                const itemResult = await client.query(
                    `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                     VALUES ($1, $2, $3, $4)
                     RETURNING *;`,
                    [order.order_id, item.productId, item.quantity, item.unitPrice]
                );
                createdItems.push(itemResult.rows[0]);
            }

            await client.query('COMMIT');
            res.status(201).send(message('success', 201, null, { order, items: createdItems, address_id: finalAddressId }));
        } catch (err) {
            await client.query('ROLLBACK');
            const code = err.statusCode || 500;
            res.status(code).send(message('error', code, err.message || 'Checkout failed.'));
        } finally {
            client.release();
        }
    });
}

export { checkoutOrder };
