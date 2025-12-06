const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
// Use raw body for Shopify webhooks (we'll implement this conditionally later if needed, but for now json is fine for API)
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
// Routes
const webhookRoutes = require('./routes/webhook.routes');
const apiRoutes = require('./routes/api.routes');

app.get('/', (req, res) => {
    res.send('Xeno Ingestion Service is Running');
});

app.use('/webhooks', webhookRoutes);
app.use('/api', apiRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
