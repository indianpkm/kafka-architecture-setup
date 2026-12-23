CREATE TABLE app.products (

    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    description TEXT,

    sku VARCHAR(50) NOT NULL UNIQUE,

    price NUMERIC(12, 2) NOT NULL,

    stock INTEGER NOT NULL DEFAULT 0,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT products_price_positive
        CHECK (price >= 0),

    CONSTRAINT products_stock_non_negative
        CHECK (stock >= 0)

);