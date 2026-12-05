BEGIN;

ALTER TABLE clients
ADD COLUMN IF NOT EXISTS event_type VARCHAR,
ADD COLUMN IF NOT EXISTS function_date DATE,
ADD COLUMN IF NOT EXISTS session VARCHAR,
ADD COLUMN IF NOT EXISTS location VARCHAR,
ADD COLUMN IF NOT EXISTS selected_package VARCHAR,
ADD COLUMN IF NOT EXISTS additional_details TEXT;

CREATE TABLE IF NOT EXISTS package_categories (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    type_code VARCHAR(50) UNIQUE,
    description TEXT,
    display_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS packages (
    package_id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL
        REFERENCES package_categories(category_id),
    name VARCHAR(150) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    base_price NUMERIC(12, 2) NOT NULL
        CHECK (base_price >= 0),
    description TEXT,
    inclusions TEXT,
    is_recommended BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS add_ons (
    add_on_id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL
        REFERENCES package_categories(category_id),
    name VARCHAR(150) NOT NULL,
    pricing_model VARCHAR(30) NOT NULL
        CHECK (pricing_model IN ('Fixed Price', 'On Request')),
    base_price NUMERIC(12, 2)
        CHECK (base_price >= 0),
    description TEXT,
    display_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CHECK (
        (pricing_model = 'Fixed Price'
            AND base_price IS NOT NULL)
        OR
        (pricing_model = 'On Request'
            AND base_price IS NULL)
    )
);

ALTER TABLE clients
ADD COLUMN IF NOT EXISTS package_id INTEGER
    REFERENCES packages(package_id),
ADD COLUMN IF NOT EXISTS package_price NUMERIC(12, 2)
    CHECK (package_price >= 0);

CREATE TABLE IF NOT EXISTS client_add_ons (
    client_id INTEGER NOT NULL
        REFERENCES clients(client_id) ON DELETE CASCADE,
    add_on_id INTEGER NOT NULL
        REFERENCES add_ons(add_on_id),
    addon_name VARCHAR(150) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1
        CHECK (quantity > 0),
    agreed_price NUMERIC(12, 2)
        CHECK (agreed_price >= 0),
    PRIMARY KEY (client_id, add_on_id)
);

COMMIT;