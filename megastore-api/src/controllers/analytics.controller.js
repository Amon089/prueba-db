    const pool = require('../config/db.mysql');

    // GET /api/analytics/suppliers
    const supplierAnalysis = async (req, res) => {
    try {
        const [rows] = await pool.query(`
        SELECT
            s.name                         AS supplier,
            SUM(o.quantity)                AS total_items_sold,
            SUM(o.quantity * p.unit_price) AS total_inventory_value
        FROM suppliers s
        JOIN products p ON p.supplier_id = s.supplier_id
        JOIN orders   o ON o.product_id  = p.product_id
        GROUP BY s.supplier_id, s.name
        ORDER BY total_items_sold DESC
        `);
        res.status(200).json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    // GET /api/analytics/customer-history/:id
    const customerHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(`
        SELECT
            c.name                         AS customer,
            c.email,
            o.order_id,
            o.transaction_date             AS date,
            p.name                         AS product,
            p.sku,
            o.quantity,
            p.unit_price,
            (o.quantity * p.unit_price)    AS total_spent
        FROM orders    o
        JOIN customers c ON c.customer_id = o.customer_id
        JOIN products  p ON p.product_id  = o.product_id
        WHERE c.customer_id = ?
        ORDER BY o.transaction_date DESC
        `, [id]);

        if (!rows.length)
        return res.status(404).json({ error: 'Customer not found or no purchases' });

        res.status(200).json({
        customer:     rows[0].customer,
        email:        rows[0].email,
        total_orders: rows.length,
        purchases:    rows
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    // GET /api/analytics/top-products?category=Electronics
    const topProducts = async (req, res) => {
    try {
        const { category } = req.query;
        if (!category)
        return res.status(400).json({ error: 'Query param ?category is required' });

        const [rows] = await pool.query(`
        SELECT
            p.name                         AS product,
            p.sku,
            p.category,
            SUM(o.quantity)                AS units_sold,
            SUM(o.quantity * p.unit_price) AS revenue
        FROM products p
        JOIN orders o ON o.product_id = p.product_id
        WHERE p.category = ?
        GROUP BY p.product_id, p.name, p.sku, p.category
        ORDER BY revenue DESC
        `, [category]);

        res.status(200).json({ category, products: rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    module.exports = { supplierAnalysis, customerHistory, topProducts };