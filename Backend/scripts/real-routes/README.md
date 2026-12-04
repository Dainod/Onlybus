# Rutas reales de OnlyBus

Scripts para cargar rutas reales del Valle de Aburrá con sus paradas y su
recorrido por las calles.

| Ruta | Zona | Paradas |
|---|---|---|
| C4-023 Estación Itagüí – Estación Ayurá (circular) | Itagüí | 17 |
| R1 1614 Itagüí – Envigado (circular, pasa cerca de Viva Envigado) | Itagüí y Envigado | 38 |

**Fuente:** Moovit, PDF "Horario y mapa de la línea", consultado el 29/11/2026.
Los datos pueden haber cambiado; verifícalos en la app de Moovit o con el AMVA.

## Archivos

| Archivo | Qué es |
|---|---|
| `routes.config.js` | Definición de las rutas y sus paradas (nombre + dirección a buscar) |
| `stops.generated.json` | Coordenadas de cada parada (generado por `geocode.js`) |
| `paths.generated.json` | Recorrido por las calles en formato *encoded polyline* (generado por `build-paths.js`) |

Los `.generated.json` están en el repositorio, así que **para cargar las rutas
en tu base local no necesitas Google**: solo el paso 3.

## Cargar las rutas en tu base de datos

Requisito: la columna `routes.path` (ver `docs/04-database-model.md`).

```bash
cd Backend
node scripts/real-routes/seed.js
```

Se puede ejecutar varias veces: actualiza las rutas en vez de duplicarlas.

## Regenerar coordenadas y recorridos (solo si cambias `routes.config.js`)

Necesitas `GOOGLE_MAPS_API_KEY` en `Backend/.env` con **Geocoding API**,
**Places API (New)**, **Directions API** y **Static Maps API** habilitadas.

```bash
node scripts/real-routes/geocode.js     # 1. coordenadas + mapa PNG por ruta para revisar
node scripts/real-routes/build-paths.js # 2. recorrido por las calles + mapa PNG
node scripts/real-routes/seed.js        # 3. guardar en la base de datos
```

Revisa los PNG antes del paso 3. Si `build-paths.js` marca un tramo con
`⚠ desvío`, normalmente la parada quedó en el sentido contrario de una vía de
un solo sentido: corrige su `query` o márcala con `skipInPath: true`.
