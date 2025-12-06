const axios = require('axios');

class ShopifyService {
    constructor(shopDomain, accessToken) {
        this.shopDomain = shopDomain;
        this.accessToken = accessToken;
        this.baseUrl = `https://${shopDomain}/admin/api/2024-01`; // Using specific API version
    }

    async getProducts() {
        try {
            console.log(`[Shopify] Fetching Products from ${this.baseUrl}/products.json`);
            const response = await axios.get(`${this.baseUrl}/products.json`, {
                headers: {
                    'X-Shopify-Access-Token': this.accessToken,
                    'Content-Type': 'application/json',
                },
            });
            console.log(`[Shopify] Products Found: ${response.data.products?.length}`);
            return response.data.products;
        } catch (error) {
            console.error('Error fetching products from Shopify:', error.response?.data || error.message);
            throw error;
            // return [];
        }
    }

    async getOrders() {
        try {
            console.log(`[Shopify] Fetching Orders from ${this.baseUrl}/orders.json`);
            const response = await axios.get(`${this.baseUrl}/orders.json?status=any`, {
                headers: {
                    'X-Shopify-Access-Token': this.accessToken,
                    'Content-Type': 'application/json',
                },
            });
            console.log(`[Shopify] Orders Found: ${response.data.orders?.length}`);
            return response.data.orders;
        } catch (error) {
            console.error('Error fetching orders from Shopify:', error.response?.data || error.message);
            return [];
        }
    }

    async getCustomers() {
        try {
            console.log(`[Shopify] Fetching Customers from ${this.baseUrl}/customers.json`);
            const response = await axios.get(`${this.baseUrl}/customers.json`, {
                headers: {
                    'X-Shopify-Access-Token': this.accessToken,
                    'Content-Type': 'application/json',
                },
            });
            console.log(`[Shopify] Customers Found: ${response.data.customers?.length}`);
            return response.data.customers;
        } catch (error) {
            console.error('Error fetching customers from Shopify:', error.response?.data || error.message);
            return [];
        }
    }
}

module.exports = ShopifyService;
