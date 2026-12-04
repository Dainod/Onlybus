
INSERT INTO roles (name)
VALUES
('admin'),
('user');
-- ==========================================================
-- ONLYBUS DATABASE SCHEMA (PRODUCTION VERSION)
-- ==========================================================

-- =========================
-- ROLES
-- =========================
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- =========================
-- USERS
-- =========================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- bcrypt hash
    role_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_users_roles
        FOREIGN KEY (role_id)
        REFERENCES roles(id)
        ON DELETE SET NULL
);

-- =========================
-- ROUTES
-- =========================
CREATE TABLE routes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Recorrido real por las calles en formato "encoded polyline" de Google.
    -- NULL = la app dibuja la ruta en línea recta entre paradas.
    path TEXT
);

-- Si tu base ya existía antes de este cambio (29/11/2026), ejecuta:
-- ALTER TABLE routes ADD COLUMN path TEXT;
-- y luego en Backend/: npx prisma generate

-- =========================
-- STOPS
-- =========================
CREATE TABLE stops (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL
);

-- =========================
-- ROUTE - STOP RELATION (ORDERED)
-- =========================
CREATE TABLE route_stops (
    id SERIAL PRIMARY KEY,
    route_id INT NOT NULL,
    stop_id INT NOT NULL,
    stop_order INT NOT NULL,

    CONSTRAINT fk_route_stops_route
        FOREIGN KEY (route_id)
        REFERENCES routes(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_route_stops_stop
        FOREIGN KEY (stop_id)
        REFERENCES stops(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_route_stop_order UNIQUE (route_id, stop_order),
    CONSTRAINT unique_route_stop UNIQUE (route_id, stop_id)
);

-- =========================
-- BUSES
-- =========================
CREATE TABLE buses (
    id SERIAL PRIMARY KEY,
    plate VARCHAR(20) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE
);

-- =========================
-- BUS - ROUTE ASSIGNMENT
-- =========================
CREATE TABLE bus_routes (
    id SERIAL PRIMARY KEY,
    bus_id INT NOT NULL,
    route_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_bus_routes_bus
        FOREIGN KEY (bus_id)
        REFERENCES buses(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_bus_routes_route
        FOREIGN KEY (route_id)
        REFERENCES routes(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_bus_route UNIQUE (bus_id, route_id)
);

-- =========================
-- GPS DEVICES
-- =========================
CREATE TABLE gps_devices (
    id SERIAL PRIMARY KEY,
    device_code VARCHAR(100) UNIQUE NOT NULL,
    bus_id INT UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_gps_bus
        FOREIGN KEY (bus_id)
        REFERENCES buses(id)
        ON DELETE CASCADE
);

-- =========================
-- GPS TRACKING (HIGH VOLUME TABLE)
-- =========================
CREATE TABLE gps_tracking (
    id SERIAL PRIMARY KEY,
    device_id INT NOT NULL,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    speed DECIMAL(5,2),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_gps_tracking_device
        FOREIGN KEY (device_id)
        REFERENCES gps_devices(id)
        ON DELETE CASCADE
);

-- Performance indexes (CRITICAL)
CREATE INDEX idx_gps_device_time
    ON gps_tracking(device_id, recorded_at DESC);

CREATE INDEX idx_gps_time
    ON gps_tracking(recorded_at DESC);

-- =========================
-- FAVORITES
-- =========================
CREATE TABLE favorites (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    route_id INT NOT NULL,

    CONSTRAINT fk_favorites_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_favorites_route
        FOREIGN KEY (route_id)
        REFERENCES routes(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_user_favorite UNIQUE (user_id, route_id)
);

-- =========================
-- PROXIMITY ALERTS
-- =========================
CREATE TABLE proximity_alerts (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    bus_id INT NOT NULL,
    stop_id INT NOT NULL,
    distance_threshold_m INT DEFAULT 500,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_alert_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_alert_bus
        FOREIGN KEY (bus_id)
        REFERENCES buses(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_alert_stop
        FOREIGN KEY (stop_id)
        REFERENCES stops(id)
        ON DELETE CASCADE
);

-- =========================
-- ROUTE NEWS / NOTIFICATIONS
-- =========================
CREATE TABLE route_notifications (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100),
    message TEXT,
    route_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_route_notifications_route
        FOREIGN KEY (route_id)
        REFERENCES routes(id)
        ON DELETE CASCADE
);

-- =========================
-- ADMIN AUDIT LOG
-- =========================
CREATE TABLE admin_audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INT,
    target_table VARCHAR(50),
    record_id INT,
    action VARCHAR(20) CHECK (action IN ('CREATE', 'READ', 'UPDATE', 'DELETE')),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audit_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE SET NULL
);


CREATE TABLE bus_current_location (
    bus_id INT PRIMARY KEY,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    speed DECIMAL(5,2), -- Útil para mostrar si el bus está estancado en tráfico
    heading INT,        -- Dirección (0-360°) para que el icono del bus gire en el mapa
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_current_bus 
        FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE
);
