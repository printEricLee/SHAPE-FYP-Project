import deleteProduct from './Delete/deleteProduct.mjs';

function setupDeleteRoutes(server, conn, message) {
	deleteProduct(server, conn, message);
}

export { setupDeleteRoutes };
