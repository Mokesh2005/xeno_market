const { PrismaClient } = require('@prisma/client');
const ShopifyService = require('./shopify.service');

const prisma = new PrismaClient();

const IngestionService = {
    async syncTenantData(tenantId) {
        // 1. Fetch Tenant Credentials
        const tenant = await prisma.tenant.findUnique({
            where: { id: tenantId },
        });

        if (!tenant || !tenant.accessToken) {
            throw new Error('Tenant not found or missing access token');
        }

        const shopify = new ShopifyService(tenant.storeDomain, tenant.accessToken);

        // 2. Fetch Data from Shopify
        console.log(`Starting sync for tenant: ${tenant.storeDomain}`);
        const [products, orders, customers] = await Promise.all([
            shopify.getProducts(),
            shopify.getOrders(),
            shopify.getCustomers(),
        ]);

        // 3. Upsert to DB
        // Sync Products
        for (const p of products) {
            await prisma.product.upsert({
                where: {
                    tenantId_shopifyId: {
                        tenantId: tenant.id,
                        shopifyId: p.id.toString(),
                    },
                },
                update: {
                    title: p.title,
                    vendor: p.vendor,
                    productType: p.product_type,
                    updatedAt: new Date(),
                },
                create: {
                    tenantId: tenant.id,
                    shopifyId: p.id.toString(),
                    title: p.title,
                    vendor: p.vendor,
                    productType: p.product_type,
                },
            });
        }

        // Sync Customers
        for (const c of customers) {
            await prisma.customer.upsert({
                where: {
                    tenantId_shopifyId: {
                        tenantId: tenant.id,
                        shopifyId: c.id.toString(),
                    },
                },
                update: {
                    email: c.email,
                    firstName: c.first_name,
                    lastName: c.last_name,
                    totalSpent: c.total_spent ? parseFloat(c.total_spent) : 0.0,
                    ordersCount: c.orders_count || 0,
                    currency: c.currency,
                    updatedAt: new Date(),
                },
                create: {
                    tenantId: tenant.id,
                    shopifyId: c.id.toString(),
                    email: c.email,
                    firstName: c.first_name,
                    lastName: c.last_name,
                    totalSpent: c.total_spent ? parseFloat(c.total_spent) : 0.0,
                    ordersCount: c.orders_count || 0,
                    currency: c.currency,
                },
            });
        }

        // Sync Orders
        for (const o of orders) {
            await prisma.order.upsert({
                where: {
                    tenantId_shopifyId: {
                        tenantId: tenant.id,
                        shopifyId: o.id.toString(),
                    },
                },
                update: {
                    orderNumber: o.order_number,
                    totalPrice: o.total_price ? parseFloat(o.total_price) : 0.0,
                    currency: o.currency,
                    financialStatus: o.financial_status,
                    processedAt: o.processed_at ? new Date(o.processed_at) : null,
                    updatedAt: new Date(),
                },
                create: {
                    tenantId: tenant.id,
                    shopifyId: o.id.toString(),
                    orderNumber: o.order_number,
                    totalPrice: o.total_price ? parseFloat(o.total_price) : 0.0,
                    currency: o.currency,
                    financialStatus: o.financial_status,
                    processedAt: o.processed_at ? new Date(o.processed_at) : null,
                    createdAt: o.created_at ? new Date(o.created_at) : new Date(),
                },
            });
        }

        console.log(`Sync complete for tenant: ${tenant.storeDomain}`);
        return {
            customersSynced: customers.length,
            ordersSynced: orders.length,
            debugProducts: products
        };
    },

    async logEvent(tenantId, eventType, payload) {
        return await prisma.customEvent.create({
            data: {
                tenantId,
                eventType,
                payload: payload || {}
            }
        });
    }
};

module.exports = IngestionService;
