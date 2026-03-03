    const pool     = require('../config/db.mysql');
    const AuditLog = require('../models/AuditLog');

    // GET /api/products
    const getAll = async (req, res) => {
    try {
        const [rows] = await pool.query(`
        SELECT p.*, s.name AS supplier_name
        FROM products p
        LEFT JOIN suppliers s ON s.supplier_id = p.supplier_id
        ORDER BY p.product_id
        `);
        res.status(200).json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    // GET /api/products/:id
    const getById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(`
        SELECT p.*, s.name AS supplier_name
        FROM products p
        LEFT JOIN suppliers s ON s.supplier_id = p.supplier_id
        WHERE p.product_id = ?
        `, [id]);
        if (!rows.length)
        return res.status(404).json({ error: 'Product not found' });
        res.status(200).json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    // POST /api/products
    const create = async (req, res) => {
    try {
        const { sku, name, unit_price, category, supplier_id } = req.body;
        if (!sku || !name || !unit_price)
        return res.status(400).json({ error: 'sku, name and unit_price are required' });

        const [result] = await pool.query(
        `INSERT INTO products (sku, name, unit_price, category, supplier_id)
        VALUES (?, ?, ?, ?, ?)`,
        [sku, name, unit_price, category, supplier_id]
        );
        res.status(201).json({ product_id: result.insertId, sku, name, unit_price, category, supplier_id });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY')
        return res.status(409).json({ error: 'SKU already exists' });
        res.status(500).json({ error: err.message });
    }
    };

    // PUT /api/products/:id
    const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { sku, name, unit_price, category, supplier_id } = req.body;

        const [result] = await pool.query(
        `UPDATE products
        SET sku         = COALESCE(?, sku),
            name        = COALESCE(?, name),
            unit_price  = COALESCE(?, unit_price),
            category    = COALESCE(?, category),
            supplier_id = COALESCE(?, supplier_id)
        WHERE product_id = ?`,
        [sku, name, unit_price, category, supplier_id, id]
        );
        if (!result.affectedRows)
        return res.status(404).json({ error: 'Product not found' });

        const [updated] = await pool.query('SELECT * FROM products WHERE product_id = ?', [id]);
        res.status(200).json(updated[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    // DELETE /api/products/:id
    const remove = async (req, res) => {
    try {
        const { id } = req.params;

        const [found] = await pool.query('SELECT * FROM products WHERE product_id = ?', [id]);
        if (!found.length)
        return res.status(404).json({ error: 'Product not found' });

        await pool.query('DELETE FROM products WHERE product_id = ?', [id]);

        await AuditLog.create({
        action:       'DELETE',
        entity:       'product',
        entity_id:    Number(id),
        deleted_data: found[0],
        performed_by: req.headers['x-user'] || 'system'
        });

        res.status(200).json({ message: 'Product deleted', logged: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    module.exports = { getAll, getById, create, update, remove };