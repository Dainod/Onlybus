import prisma from '../db/prisma.js';
import { logAudit } from '../utils/audit.js';

// ==========================================
// LISTAR TODAS LAS RUTAS
// ==========================================
export const getRoutes = async (req, res) => {
  try {
    const routes = await prisma.routes.findMany({
      // El recorrido (path) es pesado; solo se envía en el detalle de cada ruta
      omit: { path: true },
      include: {
        _count: { select: { route_stops: true } }
      },
      orderBy: { id: 'asc' }
    });

    res.status(200).json({ routes });
  } catch (error) {
    console.error('Error al listar rutas:', error);
    res.status(500).json({ error: 'Error interno del servidor al listar rutas.' });
  }
};

// ==========================================
// CREAR RUTA
// ==========================================
export const createRoute = async (req, res) => {
  const { name, description } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ error: 'El nombre de la ruta es obligatorio.' });
    }

    const route = await prisma.routes.create({
      data: { name, description }
    });

    await logAudit(req, { table: 'routes', recordId: route.id, action: 'CREATE', description: `Ruta "${name}" creada.` });
    res.status(201).json({ message: 'Ruta creada exitosamente.', route });
  } catch (error) {
    console.error('Error al crear ruta:', error);
    res.status(500).json({ error: 'Error interno del servidor al crear ruta.' });
  }
};

// ==========================================
// OBTENER RUTA POR ID (con sus paradas ordenadas)
// ==========================================
export const getRouteById = async (req, res) => {
  const { id } = req.params;

  try {
    const route = await prisma.routes.findUnique({
      where: { id: parseInt(id) },
      include: {
        route_stops: {
          include: { stops: true },
          orderBy: { stop_order: 'asc' }
        }
      }
    });

    if (!route) {
      return res.status(404).json({ error: 'Ruta no encontrada.' });
    }

    res.status(200).json({ route });
  } catch (error) {
    console.error('Error al obtener ruta:', error);
    res.status(500).json({ error: 'Error interno del servidor al obtener ruta.' });
  }
};

// ==========================================
// ACTUALIZAR RUTA
// ==========================================
export const updateRoute = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  try {
    const exists = await prisma.routes.findUnique({ where: { id: parseInt(id) } });
    if (!exists) {
      return res.status(404).json({ error: 'Ruta no encontrada.' });
    }

    const route = await prisma.routes.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description })
      }
    });

    await logAudit(req, { table: 'routes', recordId: route.id, action: 'UPDATE', description: `Ruta "${route.name}" actualizada.` });
    res.status(200).json({ message: 'Ruta actualizada exitosamente.', route });
  } catch (error) {
    console.error('Error al actualizar ruta:', error);
    res.status(500).json({ error: 'Error interno del servidor al actualizar ruta.' });
  }
};

// ==========================================
// ELIMINAR RUTA
// ==========================================
export const deleteRoute = async (req, res) => {
  const { id } = req.params;

  try {
    const exists = await prisma.routes.findUnique({ where: { id: parseInt(id) } });
    if (!exists) {
      return res.status(404).json({ error: 'Ruta no encontrada.' });
    }

    await prisma.routes.delete({ where: { id: parseInt(id) } });
    await logAudit(req, { table: 'routes', recordId: exists.id, action: 'DELETE', description: `Ruta "${exists.name}" eliminada.` });

    res.status(200).json({ message: 'Ruta eliminada exitosamente.' });
  } catch (error) {
    console.error('Error al eliminar ruta:', error);
    res.status(500).json({ error: 'Error interno del servidor al eliminar ruta.' });
  }
};

// ==========================================
// AGREGAR PARADA A UNA RUTA (Tarea 1.3)
// ==========================================
export const addStopToRoute = async (req, res) => {
  const { id } = req.params;
  const { stop_id, stop_order } = req.body;

  try {
    if (!stop_id || stop_order === undefined) {
      return res.status(400).json({ error: 'stop_id y stop_order son obligatorios.' });
    }

    const route = await prisma.routes.findUnique({ where: { id: parseInt(id) } });
    if (!route) {
      return res.status(404).json({ error: 'Ruta no encontrada.' });
    }

    const stop = await prisma.stops.findUnique({ where: { id: parseInt(stop_id) } });
    if (!stop) {
      return res.status(404).json({ error: 'Parada no encontrada.' });
    }

    const routeStop = await prisma.route_stops.create({
      data: {
        route_id: parseInt(id),
        stop_id: parseInt(stop_id),
        stop_order: parseInt(stop_order)
      },
      include: { stops: true }
    });

    await logAudit(req, {
      table: 'route_stops',
      recordId: routeStop.id,
      action: 'CREATE',
      description: `Parada "${stop.name}" agregada a la ruta "${route.name}" (orden ${stop_order}).`
    });
    res.status(201).json({ message: 'Parada agregada a la ruta exitosamente.', routeStop });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'La parada ya está asignada a esta ruta o el orden ya existe.' });
    }
    console.error('Error al agregar parada a ruta:', error);
    res.status(500).json({ error: 'Error interno del servidor al agregar parada.' });
  }
};

// ==========================================
// QUITAR PARADA DE UNA RUTA
// ==========================================
export const removeStopFromRoute = async (req, res) => {
  const route_id = parseInt(req.params.id);
  const stop_id = parseInt(req.params.stopId);

  try {
    const routeStop = await prisma.route_stops.findUnique({
      where: { route_id_stop_id: { route_id, stop_id } },
      include: { stops: true, routes: true }
    });

    if (!routeStop) {
      return res.status(404).json({ error: 'La parada no pertenece a esta ruta.' });
    }

    await prisma.route_stops.delete({ where: { id: routeStop.id } });
    await logAudit(req, {
      table: 'route_stops',
      recordId: routeStop.id,
      action: 'DELETE',
      description: `Parada "${routeStop.stops.name}" retirada de la ruta "${routeStop.routes.name}".`
    });

    res.status(200).json({ message: 'Parada retirada de la ruta exitosamente.' });
  } catch (error) {
    console.error('Error al quitar parada de ruta:', error);
    res.status(500).json({ error: 'Error interno del servidor al quitar parada.' });
  }
};
// GET /api/routes/:id/details
// Paradas ordenadas + buses de la ruta con su posición actual
export const getRouteDetails = async (req, res) => {
  const routeId = parseInt(req.params.id);
  if (Number.isNaN(routeId)) {
    return res.status(400).json({ error: 'ID de ruta inválido.' });
  }

  try {
    const route = await prisma.routes.findUnique({
      where: { id: routeId },
      include: {
        route_stops: {
          orderBy: { stop_order: 'asc' },
          include: { stops: true },
        },
        bus_routes: {
          include: {
            buses: { include: { bus_current_location: true } },
          },
        },
      },
    });

    if (!route) {
      return res.status(404).json({ error: 'Ruta no encontrada.' });
    }

    // Number(): Prisma devuelve los Decimal como texto y el mapa necesita números
    const stops = route.route_stops.map((rs) => ({
      id: rs.stops.id,
      name: rs.stops.name,
      latitude: Number(rs.stops.latitude),
      longitude: Number(rs.stops.longitude),
      stop_order: rs.stop_order,
    }));

    // solo buses activos que ya hayan reportado posición
    const buses = route.bus_routes
      .filter((br) => br.buses.is_active !== false && br.buses.bus_current_location)
      .map((br) => ({
        id: br.buses.id,
        plate: br.buses.plate,
        latitude: Number(br.buses.bus_current_location.latitude),
        longitude: Number(br.buses.bus_current_location.longitude),
      }));

    return res.status(200).json({ id: route.id, name: route.name, stops, buses });
  } catch (error) {
    console.error('[getRouteDetails]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
