# Onlybus
ESTE SERA LA IDEA QUE NOS SACARA DE LA POBREZA ECONOMICA



# 🚍 OnlyBus

## 🧠 Descripción del proyecto

OnlyBus es un sistema de transporte público que permite la gestión de buses, rutas y paradas, así como el seguimiento en tiempo real de vehículos mediante GPS.

El sistema está diseñado para mejorar la experiencia de los usuarios del transporte público, permitiendo visualizar la ubicación de los buses en un mapa y consultar información de rutas.

---

## 🎯 Objetivo

Desarrollar una plataforma web y backend que permita:

- Gestión de usuarios y roles
- Administración de buses y rutas
- Visualización de paradas (stops)
- Seguimiento GPS en tiempo real
- Historial de recorridos
- Sistema de favoritos para usuarios

---

## 🏗️ Arquitectura del sistema

El proyecto está dividido en tres capas principales:

### 🔵 Backend
- Node.js
- Express
- Prisma ORM
- PostgreSQL

### ⚡ Tiempo real
- Socket.io (GPS en vivo)

### 🧹 Automatización
- node-cron (limpieza de datos GPS)

---

## 🧱 Base de datos

El sistema está basado en PostgreSQL con modelo relacional normalizado:

### Entidades principales:
- users
- roles
- buses
- routes
- stops
- bus_current_location
- gps_tracking
- favorites

---

## 📡 Módulo GPS

El sistema GPS permite:

- Visualizar ubicación actual de buses
- Guardar historial de movimientos
- Actualizar posiciones en tiempo real

### Tablas:
- bus_current_location → ubicación actual
- gps_tracking → historial

---

## 🔐 Seguridad

- bcryptjs → encriptación de contraseñas
- jsonwebtoken → autenticación (JWT)
- dotenv → variables de entorno seguras

---

## 📦 Dependencias principales

```bash
npm install express prisma @prisma/client pg
npm install bcryptjs jsonwebtoken dotenv cors morgan socket.io node-cron
```

---

## 🚀 Cómo correr el proyecto

### Backend (`Backend/`)
1. Copia `Backend/.env.example` como `Backend/.env` y completa `DATABASE_URL` y `JWT_SECRET`.
2. Instala y prepara la base de datos:
   ```bash
   cd Backend
   npm install
   npx prisma db push        # crea/actualiza las tablas
   npx prisma generate
   npm run seed:routes       # carga las rutas reales C4-023 y R1 1614
   npm run dev
   ```
3. Comentarios enviados desde la app: `npm run feedback`.

### App móvil (`Mobile/`)
1. Copia `Mobile/.env.local.example` como `Mobile/.env.local` y pon la clave de Google Maps (pídesela al dueño del proyecto).
2. En `Mobile/constants/config.ts` cambia la IP por la de tu PC en la red Wi-Fi (o usa el backend en la nube).
3. Instala y ejecuta en un emulador o celular Android:
   ```bash
   cd Mobile
   npm install
   npx expo run:android      # la primera vez (compila la app de desarrollo)
   npx expo start --dev-client
   ```

> La carpeta `Mobile/android` se genera sola con `npx expo prebuild`: no la edites a mano.

### En la nube
- Backend: Render (`render.yaml`), base de datos en Neon.
- APK de prueba: ver la sección **Releases** del repositorio.
