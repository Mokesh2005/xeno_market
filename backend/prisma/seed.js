const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding demo data...');

    // 1. Create a Demo Tenant
    const tenant = await prisma.tenant.upsert({
        where: { storeDomain: 'demo-store.myshopify.com' },
        update: {},
        create: {
            storeDomain: 'demo-store.myshopify.com',
            accessToken: 'demo_token',
            shopName: 'Xeno Demo Store',
            email: 'demo@xeno.com'
        }
    });

    console.log(`Created Tenant: ${tenant.storeDomain}`);

    // 2. Create Products
    await prisma.product.createMany({
        skipDuplicates: true,
        data: [
            { tenantId: tenant.id, shopifyId: '101', title: 'Xeno T-Shirt', vendor: 'Xeno Merch', productType: 'Apparel' },
            { tenantId: tenant.id, shopifyId: '102', title: 'FDE Hoodie', vendor: 'Xeno Merch', productType: 'Apparel' },
            { tenantId: tenant.id, shopifyId: '103', title: 'Coffee Mug', vendor: 'Home', productType: 'Accessories' }
        ]
    });

    // 3. Create Customers
    await prisma.customer.createMany({
        skipDuplicates: true,
        data: [
            { tenantId: tenant.id, shopifyId: '201', email: 'alice@example.com', firstName: 'Alice', lastName: 'Doe', totalSpent: 120.50, ordersCount: 2 },
            { tenantId: tenant.id, shopifyId: '202', email: 'bob@example.com', firstName: 'Bob', lastName: 'Smith', totalSpent: 50.00, ordersCount: 1 },
            { tenantId: tenant.id, shopifyId: '203', email: 'charlie@example.com', firstName: 'Charlie', lastName: 'Brown', totalSpent: 300.00, ordersCount: 5 }
        ]
    });

    // 4. Create Orders (Historical Data for Chart)
    // Generate orders for the last 7 days
    const orders = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        orders.push({
            tenantId: tenant.id,
            shopifyId: `30${i}`,
            orderNumber: 1000 + i,
            totalPrice: Math.floor(Math.random() * 100) + 20, // Random price between 20 and 120
            financialStatus: 'paid',
            createdAt: date,
            processedAt: date,
            currency: 'USD'
        });
    }

    await prisma.order.createMany({
        skipDuplicates: true,
        data: orders
    });

    // 5. Create Custom Events
    await prisma.customEvent.create({
        data: {
            tenantId: tenant.id,
            eventType: 'cart_abandoned',
            payload: { cartId: 'cid_999', items: 2, value: 45.00 }
        }
    });

    console.log('Seeding complete! You can login with domain: demo-store.myshopify.com');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
