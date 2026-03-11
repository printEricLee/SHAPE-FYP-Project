import { updateUser } from './Put/updateUser.mjs';
import { updateProduct } from './Put/updateProduct.mjs';
import { updateOrder } from './Put/updateOrder.mjs';
import { updateOrderItem } from './Put/updateOrderItem.mjs';
import { updatePayment } from './Put/updatePayment.mjs';
import { updateDelivery } from './Put/updateDelivery.mjs';

function setupPutRoutes(server, conn, message) {
    updateUser(server, conn, message);
    updateProduct(server, conn, message);
    updateOrder(server, conn, message);
    updateOrderItem(server, conn, message);
    updatePayment(server, conn, message);
    updateDelivery(server, conn, message);
}

export { setupPutRoutes };
