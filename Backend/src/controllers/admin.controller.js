import bcrypt from 'bcryptjs';
import prisma from '../db/prisma.js';
import { ROLES } from '../constants/roles.js';
import { BUS_ONLINE_THRESHOLD_MIN } from '../constants/tracking.js';
import { logAudit } from '../utils/audit.js';
import { isValidEmail, normalizeEmail, validateName, validatePassword } from '../utils/validation.js';

const PAGE_SIZE = 20;

const onlineSince = () => new Date(Date.now() - BUS_ONLINE_THRESHOLD_MIN * 60 * 1000);

const parsePage = (value) => Math.max(parseInt(value) || 1, 1);

// ==========================================
// RESUMEN GENERAL (KPIs)
// ==========================================
// GET /api/admin/stats
export const getStats = async (req, res) => {
  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  try {
    const [
      usersTotal,
      usersActive,
      admins,
      busesTotal,
      busesActive,
      busesOnline,
      routesTotal,
      stopsTotal,
      gpsTotal,
      gpsActive,
      trackingLast24h,
      alertsActive,
      favoritesTotal,
      newUsersLast24h
    ] = await Promise.all([
      prisma.users.count(),
      prisma.users.count({ where: { is_active: true } }),
      prisma.users.count({ where: { role_id: ROLES.ADMIN } }),
      prisma.buses.count(),
      prisma.buses.count({ where: { is_active: true } }),
      prisma.bus_current_location.count({ where: { updated_at: { gte: onlineSince() } } }),
      prisma.routes.count(),
      prisma.stops.count(),
      prisma.gps_devices.count(),
      prisma.gps_devices.count({ where: { is_active: true } }),
      prisma.gps_tracking.count({ where: { recorded_at: { gte: last24h } } }),
      prisma.proximity_alerts.count({ where: { is_active: true } }),
      prisma.favorites.count(),
      prisma.users.count({ where: { created_at: { gte: last24h } } })
    ]);

    return res.status(200).json({
      ok: true,
      data: {
        users: { total: usersTotal, active: usersActive, admins, newLast24h: newUsersLast24h },
        buses: { total: busesTotal, active: busesActive, online: busesOnline },
        routes: { total: routesTotal },
        stops: { total: stopsTotal },
        gpsDevices: { total: gpsTotal, active: gpsActive },
        tracking: { last24h: trackingLast24h },
        alerts: { active: alertsActive },
        favorites: { total: favoritesTotal },
        onlineThresholdMin: BUS_ONLINE_THRESHOLD_MIN
      }
    });
  } catch (error) {
    console.error('[getStats]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// ==========================================
// FLOTA: BUSES + UBICACIÓN + GPS + RUTAS
// ==========================================
// GET /api/admin/buses
export const getBuses = async (req, res) => {
  try {
    const buses = await prisma.buses.findMany({
      include: {
        bus_current_location: true,
        gps_devices: { select: { id: true, device_code: true, is_active: true } },
        bus_routes: { include: { routes: { select: { id: true, name: true } } } },
        _count: { select: { proximity_alerts: true } }
      },
      orderBy: { id: 'asc' }
    });

    const threshold = onlineSince();
    const data = buses.map((bus) => ({
      ...bus,
      is_online: Boolean(bus.bus_current_location?.updated_at && bus.bus_current_location.updated_at >= threshold)
    }));

    return res.status(200).json({ ok: true, total: data.length, data });
  } catch (error) {
    console.error('[getBuses]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// POST /api/admin/buses
export const createBus = async (req, res) => {
  const plate = req.body.plate?.trim().toUpperCase();
  const { is_active } = req.body;

  if (!plate) {
    return res.status(400).json({ error: 'La placa es obligatoria.' });
  }

  try {
    const bus = await prisma.buses.create({
      data: { plate, is_active: is_active ?? true }
    });

    await logAudit(req, { table: 'buses', recordId: bus.id, action: 'CREATE', description: `Bus ${plate} creado.` });
    return res.status(201).json({ ok: true, message: 'Bus creado.', data: bus });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ya existe un bus con esa placa.' });
    }
    console.error('[createBus]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// PUT /api/admin/buses/:id
export const updateBus = async (req, res) => {
  const id = parseInt(req.params.id);
  const plate = req.body.plate?.trim().toUpperCase();
  const { is_active } = req.body;

  try {
    const exists = await prisma.buses.findUnique({ where: { id } });
    if (!exists) {
      return res.status(404).json({ error: 'Bus no encontrado.' });
    }

    const bus = await prisma.buses.update({
      where: { id },
      data: {
        ...(plate && { plate }),
        ...(typeof is_active === 'boolean' && { is_active })
      }
    });

    await logAudit(req, { table: 'buses', recordId: id, action: 'UPDATE', description: `Bus ${bus.plate} actualizado.` });
    return res.status(200).json({ ok: true, message: 'Bus actualizado.', data: bus });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ya existe un bus con esa placa.' });
    }
    console.error('[updateBus]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// DELETE /api/admin/buses/:id
export const deleteBus = async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const bus = await prisma.buses.findUnique({ where: { id } });
    if (!bus) {
      return res.status(404).json({ error: 'Bus no encontrado.' });
    }

    await prisma.buses.delete({ where: { id } });

    await logAudit(req, { table: 'buses', recordId: id, action: 'DELETE', description: `Bus ${bus.plate} eliminado.` });
    return res.status(200).json({ ok: true, message: 'Bus eliminado.' });
  } catch (error) {
    console.error('[deleteBus]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// POST /api/admin/buses/:id/routes — asignar ruta
export const assignRoute = async (req, res) => {
  const bus_id = parseInt(req.params.id);
  const route_id = parseInt(req.body.route_id);

  if (!route_id) {
    return res.status(400).json({ error: 'route_id es obligatorio.' });
  }

  try {
    const [bus, route] = await Promise.all([
      prisma.buses.findUnique({ where: { id: bus_id } }),
      prisma.routes.findUnique({ where: { id: route_id } })
    ]);
    if (!bus) return res.status(404).json({ error: 'Bus no encontrado.' });
    if (!route) return res.status(404).json({ error: 'Ruta no encontrada.' });

    const assignment = await prisma.bus_routes.create({ data: { bus_id, route_id } });

    await logAudit(req, {
      table: 'bus_routes',
      recordId: assignment.id,
      action: 'CREATE',
      description: `Bus ${bus.plate} asignado a la ruta "${route.name}".`
    });
    return res.status(201).json({ ok: true, message: 'Ruta asignada.', data: assignment });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Este bus ya está asignado a esa ruta.' });
    }
    console.error('[assignRoute]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// DELETE /api/admin/buses/:id/routes/:routeId — quitar ruta
export const unassignRoute = async (req, res) => {
  const bus_id = parseInt(req.params.id);
  const route_id = parseInt(req.params.routeId);

  try {
    const assignment = await prisma.bus_routes.findUnique({
      where: { bus_id_route_id: { bus_id, route_id } },
      include: { buses: true, routes: true }
    });
    if (!assignment) {
      return res.status(404).json({ error: 'Asignación no encontrada.' });
    }

    await prisma.bus_routes.delete({ where: { id: assignment.id } });

    await logAudit(req, {
      table: 'bus_routes',
      recordId: assignment.id,
      action: 'DELETE',
      description: `Bus ${assignment.buses.plate} retirado de la ruta "${assignment.routes.name}".`
    });
    return res.status(200).json({ ok: true, message: 'Ruta retirada del bus.' });
  } catch (error) {
    console.error('[unassignRoute]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// ==========================================
// DISPOSITIVOS GPS
// ==========================================
// GET /api/admin/gps-devices
export const getGpsDevices = async (req, res) => {
  try {
    const devices = await prisma.gps_devices.findMany({
      include: {
        buses: { select: { id: true, plate: true } },
        gps_tracking: { orderBy: { recorded_at: 'desc' }, take: 1, select: { recorded_at: true } }
      },
      orderBy: { id: 'asc' }
    });

    const data = devices.map(({ gps_tracking, ...device }) => ({
      ...device,
      last_seen: gps_tracking[0]?.recorded_at ?? null
    }));

    return res.status(200).json({ ok: true, total: data.length, data });
  } catch (error) {
    console.error('[getGpsDevices]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// POST /api/admin/gps-devices
export const createGpsDevice = async (req, res) => {
  const device_code = req.body.device_code?.trim();
  const bus_id = req.body.bus_id ? parseInt(req.body.bus_id) : null;

  if (!device_code) {
    return res.status(400).json({ error: 'El código del dispositivo es obligatorio.' });
  }

  try {
    const device = await prisma.gps_devices.create({
      data: { device_code, bus_id, is_active: true }
    });

    await logAudit(req, { table: 'gps_devices', recordId: device.id, action: 'CREATE', description: `GPS ${device_code} registrado.` });
    return res.status(201).json({ ok: true, message: 'Dispositivo GPS registrado.', data: device });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'El código ya existe o el bus ya tiene un GPS asignado.' });
    }
    if (error.code === 'P2003') {
      return res.status(404).json({ error: 'El bus no existe.' });
    }
    console.error('[createGpsDevice]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// PUT /api/admin/gps-devices/:id
export const updateGpsDevice = async (req, res) => {
  const id = parseInt(req.params.id);
  const { is_active, bus_id } = req.body;

  try {
    const exists = await prisma.gps_devices.findUnique({ where: { id } });
    if (!exists) {
      return res.status(404).json({ error: 'Dispositivo GPS no encontrado.' });
    }

    const device = await prisma.gps_devices.update({
      where: { id },
      data: {
        ...(typeof is_active === 'boolean' && { is_active }),
        // bus_id: null desasigna el GPS
        ...(bus_id !== undefined && { bus_id: bus_id ? parseInt(bus_id) : null })
      }
    });

    await logAudit(req, { table: 'gps_devices', recordId: id, action: 'UPDATE', description: `GPS ${device.device_code} actualizado.` });
    return res.status(200).json({ ok: true, message: 'Dispositivo GPS actualizado.', data: device });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ese bus ya tiene un GPS asignado.' });
    }
    if (error.code === 'P2003') {
      return res.status(404).json({ error: 'El bus no existe.' });
    }
    console.error('[updateGpsDevice]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// ==========================================
// USUARIOS
// ==========================================
// GET /api/admin/users?search=&role_id=&page=
export const getUsers = async (req, res) => {
  const page = parsePage(req.query.page);
  const search = req.query.search?.trim();
  const role_id = req.query.role_id ? parseInt(req.query.role_id) : undefined;

  const where = {
    ...(role_id && { role_id }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    })
  };

  try {
    const [total, users] = await Promise.all([
      prisma.users.count({ where }),
      prisma.users.findMany({
        where,
        // Nunca devolver el hash de la contraseña
        select: {
          id: true,
          name: true,
          email: true,
          role_id: true,
          is_active: true,
          created_at: true,
          roles: { select: { name: true } },
          _count: { select: { favorites: true, proximity_alerts: true } }
        },
        orderBy: { id: 'asc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE
      })
    ]);

    return res.status(200).json({ ok: true, total, page, pageSize: PAGE_SIZE, data: users });
  } catch (error) {
    console.error('[getUsers]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// GET /api/admin/roles
export const getRoles = async (req, res) => {
  try {
    const roles = await prisma.roles.findMany({ orderBy: { id: 'asc' } });
    return res.status(200).json({ ok: true, data: roles });
  } catch (error) {
    console.error('[getRoles]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// POST /api/admin/users — crear una cuenta (pasajero o administrador)
export const createUser = async (req, res) => {
  const name = req.body.name?.trim();
  const email = normalizeEmail(req.body.email);
  const role_id = parseInt(req.body.role_id) || ROLES.PASSENGER;
  const { password } = req.body;

  const nameError = validateName(name);
  if (nameError) return res.status(400).json({ error: nameError });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'El correo electrónico no es válido.' });
  const passwordError = validatePassword(password);
  if (passwordError) return res.status(400).json({ error: passwordError });

  try {
    const role = await prisma.roles.findUnique({ where: { id: role_id } });
    if (!role) return res.status(400).json({ error: 'El rol no existe.' });

    const hashed = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const user = await prisma.users.create({
      data: { name, email, password: hashed, role_id, is_active: true },
      select: { id: true, name: true, email: true, role_id: true, is_active: true }
    });

    await logAudit(req, {
      table: 'users',
      recordId: user.id,
      action: 'CREATE',
      description: `Cuenta ${email} creada con rol ${role.name}.`
    });
    return res.status(201).json({ ok: true, message: 'Usuario creado.', data: user });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ese correo ya está registrado.' });
    }
    console.error('[createUser]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// PATCH /api/admin/users/:id — editar nombre, correo, rol o estado
export const updateUser = async (req, res) => {
  const id = parseInt(req.params.id);
  const { is_active } = req.body;
  const role_id = req.body.role_id !== undefined ? parseInt(req.body.role_id) : undefined;
  const name = req.body.name !== undefined ? req.body.name.trim() : undefined;
  const email = req.body.email !== undefined ? normalizeEmail(req.body.email) : undefined;

  // Evita que un admin se bloquee a sí mismo fuera del Dashboard
  if (id === req.user.id && (is_active === false || (role_id !== undefined && role_id !== ROLES.ADMIN))) {
    return res.status(400).json({ error: 'No puedes desactivar ni quitarte el rol de administrador a ti mismo.' });
  }

  if (name !== undefined) {
    const nameError = validateName(name);
    if (nameError) return res.status(400).json({ error: nameError });
  }
  if (email !== undefined && !isValidEmail(email)) {
    return res.status(400).json({ error: 'El correo electrónico no es válido.' });
  }

  try {
    const user = await prisma.users.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    if (role_id !== undefined) {
      const role = await prisma.roles.findUnique({ where: { id: role_id } });
      if (!role) {
        return res.status(400).json({ error: 'El rol no existe.' });
      }
    }

    const updated = await prisma.users.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(email !== undefined && { email }),
        ...(typeof is_active === 'boolean' && { is_active }),
        ...(role_id !== undefined && { role_id })
      },
      select: { id: true, name: true, email: true, role_id: true, is_active: true }
    });

    const changes = [
      name !== undefined && name !== user.name && `nombre → ${name}`,
      email !== undefined && email !== user.email && `correo → ${email}`,
      typeof is_active === 'boolean' && is_active !== user.is_active && (is_active ? 'activado' : 'desactivado'),
      role_id !== undefined && role_id !== user.role_id && `rol → ${role_id}`
    ].filter(Boolean).join(', ') || 'sin cambios';

    await logAudit(req, { table: 'users', recordId: id, action: 'UPDATE', description: `Usuario ${user.email}: ${changes}.` });
    return res.status(200).json({ ok: true, message: 'Usuario actualizado.', data: updated });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ese correo ya está en uso por otra cuenta.' });
    }
    console.error('[updateUser]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// PUT /api/admin/users/:id/password — restablecer la contraseña de otro usuario
export const resetUserPassword = async (req, res) => {
  const id = parseInt(req.params.id);
  const { new_password } = req.body;

  // La contraseña propia se cambia desde "Mi cuenta", que exige la contraseña actual
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Para cambiar tu propia contraseña usa la sección Mi cuenta.' });
  }

  const passwordError = validatePassword(new_password);
  if (passwordError) return res.status(400).json({ error: passwordError });

  try {
    const user = await prisma.users.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    const hashed = await bcrypt.hash(new_password, await bcrypt.genSalt(10));
    await prisma.users.update({ where: { id }, data: { password: hashed } });

    await logAudit(req, { table: 'users', recordId: id, action: 'UPDATE', description: `Contraseña de ${user.email} restablecida.` });
    return res.status(200).json({ ok: true, message: 'Contraseña restablecida.' });
  } catch (error) {
    console.error('[resetUserPassword]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// ==========================================
// NOTIFICACIONES DE RUTA
// ==========================================
// GET /api/admin/notifications
export const getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.route_notifications.findMany({
      include: { routes: { select: { id: true, name: true } } },
      orderBy: { created_at: 'desc' },
      take: 100
    });
    return res.status(200).json({ ok: true, data: notifications });
  } catch (error) {
    console.error('[getNotifications]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// POST /api/admin/notifications
export const createNotification = async (req, res) => {
  const title = req.body.title?.trim();
  const message = req.body.message?.trim();
  const route_id = req.body.route_id ? parseInt(req.body.route_id) : null;

  if (!title || !message) {
    return res.status(400).json({ error: 'Título y mensaje son obligatorios.' });
  }

  try {
    const notification = await prisma.route_notifications.create({
      data: { title, message, route_id },
      include: { routes: { select: { id: true, name: true } } }
    });

    await logAudit(req, {
      table: 'route_notifications',
      recordId: notification.id,
      action: 'CREATE',
      description: `Notificación "${title}" publicada.`
    });
    return res.status(201).json({ ok: true, message: 'Notificación publicada.', data: notification });
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(404).json({ error: 'La ruta no existe.' });
    }
    console.error('[createNotification]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// DELETE /api/admin/notifications/:id
export const deleteNotification = async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const notification = await prisma.route_notifications.findUnique({ where: { id } });
    if (!notification) {
      return res.status(404).json({ error: 'Notificación no encontrada.' });
    }

    await prisma.route_notifications.delete({ where: { id } });

    await logAudit(req, {
      table: 'route_notifications',
      recordId: id,
      action: 'DELETE',
      description: `Notificación "${notification.title}" eliminada.`
    });
    return res.status(200).json({ ok: true, message: 'Notificación eliminada.' });
  } catch (error) {
    console.error('[deleteNotification]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// ==========================================
// AUDITORÍA
// ==========================================
// GET /api/admin/audit-logs?page=
export const getAuditLogs = async (req, res) => {
  const page = parsePage(req.query.page);

  try {
    const [total, logs] = await Promise.all([
      prisma.admin_audit_logs.count(),
      prisma.admin_audit_logs.findMany({
        include: { users: { select: { id: true, name: true, email: true } } },
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE
      })
    ]);

    return res.status(200).json({ ok: true, total, page, pageSize: PAGE_SIZE, data: logs });
  } catch (error) {
    console.error('[getAuditLogs]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
