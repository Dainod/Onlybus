# 📍 MÓDULO GPS — ONLYBUS

## 🧠 Descripción

El módulo GPS de OnlyBus es responsable del seguimiento en tiempo real de los buses, así como del almacenamiento del historial de recorridos. Este sistema permite visualizar la ubicación actual de cada bus y analizar sus trayectos históricos.

---

# 🏗️ Arquitectura del módulo GPS

El sistema GPS está compuesto por dos partes principales:

## 🟢 1. Ubicación en tiempo real
## 🟡 2. Historial de ubicaciones
## 🧹 3. Limpieza automática de datos

---

# 📍 1. Tabla: bus_current_location

## 🎯 Propósito

Almacenar la **última ubicación conocida de cada bus**.

## 🧱 Estructura

```sql
CREATE TABLE bus_current_location (
    bus_id INT PRIMARY KEY,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    speed DECIMAL(5,2),
    heading INT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_current_bus 
        FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE
);


