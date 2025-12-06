const IngestionService = require('../services/ingestion.service');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.triggerSync = async (req, res) => {
    const { tenantId } = req.body;
    if (!tenantId) {
        return res.status(400).json({ error: 'Tenant ID is required' });
    }

    try {
        const result = await IngestionService.syncTenantData(tenantId);
        res.json({ success: true, message: 'Sync completed successfully', data: result });
    } catch (error) {
        console.error('Ingestion Error:', error);
        res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
};

exports.trackEvent = async (req, res) => {
    const { tenantId, eventType, payload } = req.body;
    if (!tenantId || !eventType) return res.status(400).json({ error: 'Missing Required Fields' });

    try {
        await IngestionService.logEvent(tenantId, eventType, payload);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createTenant = async (req, res) => {
    const { storeDomain, accessToken, shopName, email } = req.body;
    try {
        // Check if tenant already exists (Login/Register flow)
        let tenant = await prisma.tenant.findUnique({
            where: { storeDomain }
        });

        if (tenant) {
            // Update token if provided, or just return existing
            // Ideally we verify token matches, but for this demo simplify
            tenant = await prisma.tenant.update({
                where: { id: tenant.id },
                data: { accessToken, shopName, email }
            });
            return res.status(200).json(tenant);
        }

        tenant = await prisma.tenant.create({
            data: {
                storeDomain,
                accessToken,
                shopName,
                email
            }
        });
        res.status(201).json(tenant);
    } catch (error) {
        console.error('Create Tenant Error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.getAllTenants = async (req, res) => {
    try {
        const tenants = await prisma.tenant.findMany();
        res.json(tenants);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

exports.getInsights = async (req, res) => {
    const { tenantId } = req.query;
    if (!tenantId) return res.status(400).json({ error: 'Tenant ID required' });

    try {
        const [customerCount, orderCount, revenueResult, topCustomers, ordersByDate, customEvents, productsByDate, customersByDate] = await Promise.all([
            prisma.customer.count({ where: { tenantId } }),
            prisma.order.count({ where: { tenantId } }),
            prisma.order.aggregate({
                where: { tenantId },
                _sum: { totalPrice: true }
            }),
            prisma.customer.findMany({
                where: { tenantId },
                orderBy: { totalSpent: 'desc' },
                take: 5
            }),
            prisma.order.findMany({
                where: { tenantId },
                orderBy: { createdAt: 'asc' },
                select: { createdAt: true, totalPrice: true }
            }),
            prisma.customEvent.findMany({
                where: { tenantId },
                orderBy: { createdAt: 'desc' },
                take: 5
            }),
            prisma.product.findMany({
                where: { tenantId },
                select: { createdAt: true }
            }),
            prisma.customer.findMany({
                where: { tenantId },
                select: { createdAt: true }
            })
        ]);

        // Helper to format date
        const formatDate = (date) => date.toISOString().split('T')[0];

        // 1. Process Sales Line Chart
        const salesByDate = {};
        ordersByDate.forEach(o => {
            const date = formatDate(o.createdAt);
            salesByDate[date] = (salesByDate[date] || 0) + parseFloat(o.totalPrice);
        });
        const salesChart = Object.entries(salesByDate)
            .map(([date, sales]) => ({ date, sales }))
            .sort((a, b) => new Date(a.date) - new Date(b.date));

        // 2. Process Daily Activity Bar Chart
        const activityMap = {};

        // Initialize simple map
        const addToMap = (date, key) => {
            if (!activityMap[date]) activityMap[date] = { date, orders: 0, customers: 0, products: 0 };
            activityMap[date][key]++;
        };

        ordersByDate.forEach(o => addToMap(formatDate(o.createdAt), 'orders'));
        productsByDate.forEach(p => addToMap(formatDate(p.createdAt), 'products'));
        customersByDate.forEach(c => addToMap(formatDate(c.createdAt), 'customers'));

        const barChartData = Object.values(activityMap).sort((a, b) => new Date(a.date) - new Date(b.date));

        res.json({
            totalCustomers: customerCount,
            totalOrders: orderCount,
            totalRevenue: revenueResult._sum.totalPrice || 0,
            topCustomers,
            salesChart,
            barChartData,
            customEvents
        });

    } catch (error) {
        console.error('Insights Error:', error);
        res.status(500).json({ error: error.message });
    }
};
