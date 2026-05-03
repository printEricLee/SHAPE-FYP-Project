import { updateProduct } from './Put/updateProduct.mjs';

function setupPutRoutes(server, conn, message) {
    updateProduct(server, conn, message);
}

export { setupPutRoutes };
