const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Map Shopify topic to handler logic
exports.handleWebhook = async (req, res) => {
    const topic = req.headers['x-shopify-topic'];
    const shopDomain = req.headers['x-shopify-shop-domain'];
    const payload = req.body;

    console.log(`Received Webhook: ${topic} from ${shopDomain}`);

    if (!shopDomain) {
        return res.status(400).send('Missing Shop Domain');
    }

    try {
        const tenant = await prisma.tenant.findUnique({
            where: { storeDomain: shopDomain }
        });

        if (!tenant) {
            console.warn(`Tenant not found for domain: ${shopDomain}`);
            return res.status(200).send('Tenant not found, ignoring'); // Return 200 to acknowledge webhook
        }

        switch (topic) {
            case 'products/create':
            case 'products/update':
                await prisma.product.upsert({
                    where: { tenantId_shopifyId: { tenantId: tenant.id, shopifyId: payload.id.toString() } },
                    update: {
                        title: payload.title,
                        vendor: payload.vendor,
                        productType: payload.product_type,
                        updatedAt: new Date()
                    },
                    create: {
                        tenantId: tenant.id,
                        shopifyId: payload.id.toString(),
                        title: payload.title,
                        vendor: payload.vendor,
                        productType: payload.product_type
                    }
                });
                break;

            case 'orders/create':
            case 'orders/updated': // 'orders/updated' might be the topic
                await prisma.order.upsert({
                    where: { tenantId_shopifyId: { tenantId: tenant.id, shopifyId: payload.id.toString() } },
                    update: {
                        totalPrice: payload.total_price ? parseFloat(payload.total_price) : 0.0,
                        financialStatus: payload.financial_status,
                        processedAt: payload.processed_at ? new Date(payload.processed_at) : null,
                        updatedAt: new Date()
                    },
                    create: {
                        tenantId: tenant.id,
                        shopifyId: payload.id.toString(),
                        orderNumber: payload.order_number,
                        totalPrice: payload.total_price ? parseFloat(payload.total_price) : 0.0,
                        currency: payload.currency,
                        financialStatus: payload.financial_status,
                        processedAt: payload.processed_at ? new Date(payload.processed_at) : null,
                        createdAt: payload.created_at ? new Date(payload.created_at) : new Date()
                    }
                });
                break;

            // Add Customer handlers similarly...
            default:
                console.log('Unhandled topic');
        }

        res.status(200).send('Webhook Processed');
    } catch (error) {
        console.error('Webhook Error:', error);
        res.status(500).send('Webhook Error');
    }
};
