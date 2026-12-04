// Datos mínimos para una base de datos nueva (p. ej. la de Render).
// Es seguro ejecutarlo en cada arranque: solo crea lo que falta.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// El código asume admin = 1 y pasajero = 2 (src/constants/roles.js): se crean en ese orden
const ROLES = ['admin', 'user'];

const seedRoles = async () => {
  for (const name of ROLES) {
    const exists = await prisma.roles.findUnique({ where: { name } });
    if (!exists) {
      await prisma.roles.create({ data: { name } });
      console.log(`[seed] Rol "${name}" creado.`);
    }
  }
};

// Primer administrador, solo si se definieron ADMIN_EMAIL y ADMIN_PASSWORD y no existe
const seedFirstAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  const exists = await prisma.users.findUnique({ where: { email } });
  if (exists) return;

  const adminRole = await prisma.roles.findUnique({ where: { name: 'admin' } });
  await prisma.users.create({
    data: {
      name: process.env.ADMIN_NAME?.trim() || 'Administrador',
      email,
      password: await bcrypt.hash(password, 10),
      role_id: adminRole.id,
      is_active: true
    }
  });
  console.log(`[seed] Administrador ${email} creado.`);
};

try {
  await seedRoles();
  await seedFirstAdmin();
} catch (error) {
  console.error('[seed] Error:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
