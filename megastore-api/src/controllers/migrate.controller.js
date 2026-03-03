    const XLSX        = require('xlsx');
    const path        = require('path');
    const pool        = require('../config/db.mysql');
    const Transaction = require('../models/Transaction');

    const runMigration = async (req, res) => {
    try {
        const filePath = path.join(__dirname, '../../docs/data_sample.xlsx');
        const workbook = XLSX.readFile(filePath);
        const rows     = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);

        let inserted = 0, skipped = 0;

        for (const row of rows) {
        // 1. Supplier — INSERT IGNORE evita duplicados
        await pool.query(
            `INSERT IGNORE INTO suppliers (name, contact) VALUES (?, ?)`,
            [row['Nombre Proveedor'], String(row['Contacto Proveedor'])]
        );
        const [[supplier]] = await pool.query(
            'SELECT supplier_id FROM suppliers WHERE name = ?',
            [row['Nombre Proveedor']]
        );

        // 2. Product
        await pool.query(
            `INSERT IGNORE INTO products (sku, name, unit_price, category, supplier_id)
            VALUES (?, ?, ?, ?, ?)`,
            [row['SKU'], row['Nombre Producto'], row['Precio Unitario'], row['Categoria Producto'], supplier.supplier_id]
        );
        const [[product]] = await pool.query(
            'SELECT product_id FROM products WHERE sku = ?',
            [row['SKU']]
        );

        // 3. Customer
        await pool.query(
            `INSERT IGNORE INTO customers (name, email, address) VALUES (?, ?, ?)`,
            [row['Nombre Cliente'], row['Email Cliente'], row['Direccion']]
        );
        const [[customer]] = await pool.query(
            'SELECT customer_id FROM customers WHERE email = ?',
            [row['Email Cliente']]
        );

        // 4. Order
        await pool.query(
            `INSERT INTO orders (transaction_date, quantity, customer_id, product_id)
            VALUES (?, ?, ?, ?)`,
            [new Date(row['Fecha']), row['Cantidad'], customer.customer_id, product.product_id]
        );

        // 5. MongoDB (upsert)
        const txId = String(row['ID Transaccion']);
        const existing = await Transaction.findOne({ transaction_id: txId });
        if (!existing) {
            await Transaction.create({
            transaction_id: txId,
            date:           new Date(row['Fecha']),
            customer: {
                name:    row['Nombre Cliente'],
                email:   row['Email Cliente'],
                address: row['Direccion']
            },
            items: [{
                sku:        row['SKU'],
                name:       row['Nombre Producto'],
                qty:        row['Cantidad'],
                unit_price: row['Precio Unitario']
            }],
            supplier_name: row['Nombre Proveedor'],
            total_amount:  row['Cantidad'] * row['Precio Unitario']
            });
            inserted++;
        } else {
            skipped++;
        }
        }

        res.status(200).json({ message: 'Migration completed', total: rows.length, inserted, skipped });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
    };

    module.exports = { runMigration };
    ```

    ---

    ### `.env.example` *(puerto MySQL = 3306)*
    ```
    DB_HOST=localhost
    DB_PORT=3306
    DB_NAME=db_megastore_exam
    DB_USER=root
    DB_PASS=your_password_here
    MONGO_URI=mongodb: localhost:27017/db_megastore_exam;
    PORT=3000