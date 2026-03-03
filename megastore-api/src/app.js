const express      = require('express');
const connectMongo = require('./config/db.mongo');
require('dotenv').config();

const app = express();
app.use(express.json());

// Connect MongoDB
connectMongo();

// Routes
app.use('/api/products',   require('./routes/products.routes'));
app.use('/api/analytics',  require('./routes/analytics.routes'));
app.use('/api/migrate',    require('./routes/migrate.routes'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// 404 handler
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));