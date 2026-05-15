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