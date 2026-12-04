import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();
const prisma = new PrismaClient();

// Coordenadas de ejemplo en la zona de Itagüí; cámbialas por paradas reales cuando quieras
const STOPS = [
  { name: 'Parada Inicio', latitude: 6.1700, longitude: -75.6150 },
  { name: 'Parada Centro', latitude: 6.1730, longitude: -75.6110 },
  { name: 'Parada Norte', latitude: 6.1765, longitude: -75.6070 },
  { name: 'Parada Final', latitude: 6.1800, longitude: -75.6030 },
];

async function main() {
  // Paradas
  const stops = [];
  for (const s of STOPS) {
    let stop = await prisma.stops.findFirst({ where: { name: s.name } });
    if (!stop) stop = await prisma.stops.create({ data: s });
    stops.push(stop);
  }

  // Ruta
  let route = await prisma.routes.findFirst({ where: { name: 'Ruta de prueba' } });
  if (!route) {
    route = await prisma.routes.create({
      data: { name: 'Ruta de prueba', description: 'Ruta creada para probar el tracking' },
    });
  }

  // Paradas de la ruta, en orden
  await prisma.route_stops.createMany({
    data: stops.map((stop, i) => ({
      route_id: route.id,
      stop_id: stop.id,
      stop_order: i + 1,
    })),
    skipDuplicates: true,
  });

  // Bus
  const bus = await prisma.buses.upsert({
    where: { plate: 'ABC123' },
    update: {},
    create: { plate: 'ABC123', is_active: true },
  });

  // Dispositivo GPS asignado al bus
  await prisma.gps_devices.upsert({
    where: { device_code: 'GPS001' },
    update: { bus_id: bus.id, is_active: true },
    create: { device_code: 'GPS001', bus_id: bus.id, is_active: true },
  });

  // Bus asignado a la ruta
  await prisma.bus_routes.createMany({
    data: [{ bus_id: bus.id, route_id: route.id }],
    skipDuplicates: true,
  });

  console.log('Datos de prueba listos:', {
    route_id: route.id,
    bus_id: bus.id,
    stop_ids: stops.map((s) => s.id),
  });
}

main()
  .catch((err) => console.error('Error en el seed:', err))
  .finally(() => prisma.$disconnect());