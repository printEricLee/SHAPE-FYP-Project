import { getHealthCheck } from './Get/getHealthCheck.mjs';
import { getUsers } from './Get/getUsers.mjs';
import { getProducts } from './Get/getProducts.mjs';
import { getOrders } from './Get/getOrders.mjs';
import { getReviews } from './Get/getReviews.mjs';
import { getStats } from './Get/getStats.mjs';

function setupGetRoutes(server, conn, message) {
    getHealthCheck(server, conn, message);
    getUsers(server, conn, message);
    getProducts(server, conn, message);
    getOrders(server, conn, message);
    getReviews(server, conn, message);
    getStats(server, conn, message);
}

export { setupGetRoutes };
