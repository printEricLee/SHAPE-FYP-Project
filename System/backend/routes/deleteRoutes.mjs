import deleteUser from './Delete/deleteUser.mjs';
import deleteReview from './Delete/deleteReview.mjs';
import deleteProduct from './Delete/deleteProduct.mjs';
import deletePayment from './Delete/deletePayment.mjs';
import deleteOrderItem from './Delete/deleteOrderItem.mjs';
import deleteOrder from './Delete/deleteOrder.mjs';
import deleteDelivery from './Delete/deleteDelivery.mjs';

function setupDeleteRoutes(server, conn, message) {
	deleteUser(server, conn, message);
	deleteReview(server, conn, message);
	deleteProduct(server, conn, message);
	deletePayment(server, conn, message);
	deleteOrderItem(server, conn, message);
	deleteOrder(server, conn, message);
	deleteDelivery(server, conn, message);
}

export { setupDeleteRoutes };
