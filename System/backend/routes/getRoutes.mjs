import { getHealthCheck } from './Get/getHealthCheck.mjs';
import { getUsers } from './Get/getUsers.mjs';
import { getProducts } from './Get/getProducts.mjs';
import { getOrders } from './Get/getOrders.mjs';
import { getOrderItems } from './Get/getOrderItems.mjs';
import { getPayments } from './Get/getPayments.mjs';
import { getDelivery } from './Get/getDelivery.mjs';
import { getReviews } from './Get/getReviews.mjs';
import { getStats } from './Get/getStats.mjs';
import { getFarmers } from './Get/getFarmers.mjs';
import { getFarms } from './Get/getFarms.mjs';

function setupGetRoutes(server, conn, message) {
    getHealthCheck(server, conn, message);
    getUsers(server, conn, message);
    getProducts(server, conn, message);
    getOrders(server, conn, message);
    getOrderItems(server, conn, message);
    getPayments(server, conn, message);
    getDelivery(server, conn, message);
    getReviews(server, conn, message);
    getStats(server, conn, message);
    getFarmers(server, conn, message);
    getFarms(server, conn, message);
}

export { setupGetRoutes };
