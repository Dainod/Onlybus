// scripts/real-routes/seed.js
// Paso 3: carga a la base de datos las rutas reales con sus paradas, su
// recorrido y un bus asignado. Usa los archivos ya generados y revisados:
//   - stops.generated.json  (coordenadas de paradas)
//   - paths.generated.json  (recorrido por las calles)
// No llama a Google. Se puede ejecutar varias veces: actualiza en vez de duplicar.
//
// Uso:  node scripts/real-routes/seed.js
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { ROUTES } from './routes.config.js';

const prisma = new PrismaClient();
const HERE = path.dirname(fileURLToPath(import.meta.url));
const STOPS = JSON.parse(fs.readFileSync(path.join(HERE, 'stops.generated.json'), 'utf8'));
const PATHS = JSON.parse(fs.readFileSync(path.join(HERE, 'paths.generated.json'), 'utf8'));

async function seedRoute(config) {
  const stops = STOPS[config.key];
  const routePath = PATHS[config.key]?.path ?? null;
  if (!stops?.length) throw new Error(`No hay paradas generadas para ${config.key}`);

  return prisma.$transaction(async (tx) => {
    // Ruta (por nombre)
    let route = await tx.routes.findFirst({ where: { name: config.name } });
    const data = { name: config.name, description: config.description, path: routePath };
    route = route
      ? await tx.routes.update({ where: { id: route.id }, data })
      : await tx.routes.create({ data });

    // Paradas en orden: se reemplaza el orden anterior de esta ruta
    await tx.route_stops.deleteMany({ where: { route_id: route.id } });
    for (const [i, s] of stops.entries()) {
      const coords = { latitude: s.latitude.toFixed(8), longitude: s.longitude.toFixed(8) };
      let stop = await tx.stops.findFirst({ where: { name: s.name, ...coords } });
      if (!stop) stop = await tx.stops.create({ data: { name: s.name, ...coords } });
      await tx.route_stops.create({
        data: { route_id: route.id, stop_id: stop.id, stop_order: i + 1 },
      });
    }

    // Bus(es) asignados a la ruta
    for (const plate of config.buses ?? []) {
      const bus = await tx.buses.upsert({
        where: { plate },
        update: { is_active: true },
        create: { plate, is_active: true },
      });
      await tx.bus_routes.createMany({
        data: [{ bus_id: bus.id, route_id: route.id }],
        skipDuplicates: true,
      });
    }

    return { id: route.id, name: route.name, stops: stops.length, path: !!routePath };
  });
}

try {
  for (const config of ROUTES) {
    const r = await seedRoute(config);
    console.log(`✓ Ruta ${r.id}: ${r.name} — ${r.stops} paradas, recorrido: ${r.path ? 'sí' : 'no'}`);
  }
} catch (err) {
  console.error('Error cargando rutas:', err);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
