    // Ejecutar en mongosh o MongoDB Compass

    db.createCollection("transactions", {
    validator: {
        $jsonSchema: {
        bsonType: "object",
        required: ["transaction_id", "date", "customer", "items"],
        properties: {
            transaction_id: {
            bsonType: "string",
            description: "Unique transaction identifier — required"
            },
            date: {
            bsonType: "date",
            description: "Transaction date — required"
            },
            customer: {
            bsonType: "object",
            required: ["name", "email"],
            properties: {
                name:    { bsonType: "string" },
                email:   { bsonType: "string" },
                address: { bsonType: "string" }
            }
            },
            items: {
            bsonType: "array",
            minItems: 1,
            items: {
                bsonType: "object",
                required: ["sku", "qty", "unit_price"],
                properties: {
                sku:        { bsonType: "string" },
                name:       { bsonType: "string" },
                qty:        { bsonType: "int"    },
                unit_price: { bsonType: "double" }
                }
            }
            },
            supplier_name: { bsonType: "string" },
            total_amount:  { bsonType: "double"  }
        }
        }
    }
    });

    // Índice único para idempotencia
    db.transactions.createIndex({ transaction_id: 1 }, { unique: true });
    // Índice por email de cliente para búsquedas rápidas
    db.transactions.createIndex({ "customer.email": 1 });

    // Colección de audit logs (sin schema estricto, solo índice)
    db.createCollection("auditlogs");
    db.auditlogs.createIndex({ entity_id: 1 });
    db.auditlogs.createIndex({ deleted_at: -1 });
    ```

    ---

    ### `.env.example`
    ```
    DB_HOST=localhost
    DB_PORT=5432
    DB_NAME=db_megastore_exam
    DB_USER=postgres
    DB_PASS=your_password_here
    MONGO_URI=mongodb;//localhost:27017/db_megastore_exam
    PORT=3000