    const XLSX        = require('xlsx');
    const path        = require('path');
    const mysql       = require('mysql2/promise');
    const mongoose    = require('mongoose');
    const Transaction = require('../src/models/Transaction');
    require('dotenv').config();

    const runMigration = async () => {
    // Conectar MySQL
    const pool = await mysql.createPool({
        host:     process.env.DB_HOST,
        port:     process.env.DB_PORT,
        database: process.env.DB_NAME,
        user:     process.env.DB_USER,
        password: process.env.DB_PASS,
    });

    // Conectar MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log(' Bases de datos conectadas');

    // Leer Excel
    const filePath = path.join(__dirname, '../docs/data_sample.xlsx');
    const workbook = XLSX.readFile(filePath);
    const rows     = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
    console.log(`${rows.length} filas encontradas en el Excel`);

    let inserted = 0, skipped = 0;

    for (const row of rows) {
        // 1. Supplier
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

    console.log(`Migración completada — Insertados: ${inserted} | Omitidos: ${skipped}`);
    await mongoose.disconnect();
    process.exit(0);
    };

    runMigration().catch(err => {
    console.error(' Error en migración:', err.message);
    process.exit(1);
    });