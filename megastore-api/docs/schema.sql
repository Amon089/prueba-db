    CREATE DATABASE IF NOT EXISTS db_megastore_exam;
    USE db_megastore_exam;

    CREATE TABLE customers (
    customer_id INT           AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)  NOT NULL,
    email       VARCHAR(150)  NOT NULL UNIQUE,
    address     TEXT
    );

    CREATE TABLE suppliers (
    supplier_id INT           AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)  NOT NULL UNIQUE,
    contact     VARCHAR(100)
    );

    CREATE TABLE products (
    product_id  INT            AUTO_INCREMENT PRIMARY KEY,
    sku         VARCHAR(50)    NOT NULL UNIQUE,
    name        VARCHAR(200)   NOT NULL,
    unit_price  DECIMAL(10,2)  NOT NULL CHECK (unit_price >= 0),
    category    VARCHAR(100),
    supplier_id INT,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id) ON DELETE SET NULL
    );

    CREATE TABLE orders (
    order_id         INT  AUTO_INCREMENT PRIMARY KEY,
    transaction_date DATE NOT NULL,
    quantity         INT  NOT NULL CHECK (quantity > 0),
    customer_id      INT,
    product_id       INT,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id)  REFERENCES products(product_id)  ON DELETE CASCADE
    );

    -- Vista para BI
    CREATE VIEW vw_order_detail AS
    SELECT
    o.order_id,
    o.transaction_date,
    c.name         AS customer_name,
    c.email        AS customer_email,
    p.name         AS product_name,
    p.sku,
    p.category,
    o.quantity,
    p.unit_price,
    (o.quantity * p.unit_price) AS total,
    s.name         AS supplier_name
    FROM orders    o
    JOIN customers c ON c.customer_id = o.customer_id
    JOIN products  p ON p.product_id  = o.product_id
    JOIN suppliers s ON s.supplier_id = p.supplier_id;