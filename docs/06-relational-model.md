# 🧩 MODELO ENTIDAD–RELACIÓN (E-R) — ONLYBUS

## 🧠 Descripción

El modelo Entidad–Relación (E-R) de OnlyBus representa visualmente las entidades del sistema, sus atributos principales y las relaciones entre ellas.

Este modelo permite entender cómo interactúan los usuarios, buses, rutas y el sistema GPS.

---

# 🏗️ Entidades principales

## 👤 Usuario
- id
- nombre
- email
- contraseña
- rol_id

## 🔐 Rol
- id
- nombre_rol

## 🚌 Bus
- id
- placa
- activo

## 🛣️ Ruta
- id
- nombre
- descripción

## 📍 Stop (Paradas)
- id
- nombre
- latitud
- longitud

## ⭐ Favoritos
- id
- user_id
- ruta_id

---

# 📡 Módulo GPS

## 📍 bus_current_location
- bus_id
- latitude
- longitude
- speed
- heading
- updated_at

## 📊 gps_tracking
- id
- bus_id
- latitude
- longitude
- speed
- recorded_at

---

# 🔗 Relaciones del sistema

## 👤 Usuario y Rol
- Un usuario pertenece a un rol
- Un rol puede tener muchos usuarios

## 🚌 Bus y Ruta
- Un bus puede estar asignado a una ruta
- Una ruta puede tener varios buses

## 🛣️ Ruta y Stops
- Una ruta tiene muchas paradas
- Una parada puede pertenecer a varias rutas

## ⭐ Usuario y Favoritos
- Un usuario puede guardar muchas rutas como favoritas
- Una ruta puede ser favorita de muchos usuarios

## 📡 Bus y GPS
- Un bus tiene una ubicación actual (1 a 1)
- Un bus tiene múltiples registros históricos (1 a muchos)

---

# 📊 Representación simplificada

```text id="er2"
USUARIO ───< FAVORITOS >─── RUTA
USUARIO ─── ROL

BUS ─── RUTA

RUTA ───< ROUTE_STOPS >─── STOP

BUS ─── bus_current_location

BUS ───< gps_tracking