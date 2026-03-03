# MegaStore API Project

This project is for a simple store.
It uses **MySQL** and **MongoDB**.

## How to run (very simple)

1. Install Node.js and npm.
2. Run `npm install` in the project folder.
3. Make a copy of `.env.example` and name it `.env`.
4. Put your database info in `.env` (host, user, pass).
5. Start MySQL and MongoDB on your computer.
6. Run `npm run start`.
7. Use Postman or curl to call the API.

## Tables data (for MySQL)

You can create these tables with the SQL script in `docs/schema.sql`.  Here is the structure in simple form:

### customers
| column      | type        |
|-------------|-------------|
| customer_id | int auto pk |
| name        | varchar     |
| email       | varchar     |
| address     | text        |

### suppliers
| column      | type        |
|-------------|-------------|
| supplier_id | int auto pk |
| name        | varchar     |
| contact     | varchar     |

### products
| column      | type        |
|-------------|-------------|
| product_id  | int auto pk |
| sku         | varchar     |
| name        | varchar     |
| unit_price  | decimal     |
| category    | varchar     |
| supplier_id | int fk      |

### orders
| column           | type        |
|------------------|-------------|
| order_id         | int auto pk |
| transaction_date | date        |
| quantity         | int         |
| customer_id      | int fk      |
| product_id       | int fk      |

You can insert sample data like this:
```sql
INSERT INTO customers (name,email,address) VALUES ('John Doe','john@example.com','123 Main St');
INSERT INTO suppliers (name,contact) VALUES ('Acme Ltd','acme@sup.com');
INSERT INTO products (sku,name,unit_price,category,supplier_id) VALUES ('SKU-001','Widget',9.99,'Tools',1);
INSERT INTO orders (transaction_date,quantity,customer_id,product_id) VALUES ('2025-01-01',2,1,1);
```

## MongoDB collections and sample document

Collection `transactions` with fields:
```
{
  transaction_id: "1",
  date: ISODate("2025-01-01"),
  customer: { name: "John Doe", email: "john@example.com", address: "123 Main St" },
  items: [ { sku: "SKU-001", name: "Widget", qty: 2, unit_price: 9.99 } ],
  supplier_name: "Acme Ltd",
  total_amount: 19.98
}
```

You can use the migration endpoint (`POST /api/migrate`) or insert manually in MongoDB.

## Flow diagrams (very simple words)

- **Migration flow**: read excel → insert supplier/product/customer/order in SQL → insert transaction in Mongo.
- **CRUD flow**: client → API → MySQL (products) → return data; on delete add log to Mongo.
- **Analytics flow**: client → API → SQL JOINs or Mongo aggregation → return results.

To make the diagrams, draw boxes for each step and arrows between them. Use any drawing tool (draw.io, pen and paper).

## Endpoints (list)

- `GET /api/products` – get all products
- `GET /api/products/:id` – get one product
- `POST /api/products` – make product
- `PUT /api/products/:id` – update product
- `DELETE /api/products/:id` – delete product + log
- `POST /api/migrate` – run migration script
- `GET /api/analytics/suppliers` – supplier report
- `GET /api/analytics/customer-history/:id` – customer orders
- `GET /api/analytics/top-products?category=...` – top products

---