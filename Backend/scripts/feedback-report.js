// scripts/feedback-report.js
// Muestra los comentarios enviados desde la app (los más recientes primero).
//
// Uso:  node scripts/feedback-report.js [cantidad]
// Para ver los de la base en la nube, ejecútalo con su DATABASE_URL:
//   DATABASE_URL="postgresql://..." node scripts/feedback-report.js
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const limit = Number(process.argv[2]) || 50;

try {
  const rows = await prisma.feedback.findMany({
    orderBy: { id: 'desc' },
    take: limit,
    include: { users: { select: { name: true, email: true } } },
  });

  const total = await prisma.feedback.count();
  const avg = await prisma.feedback.aggregate({ _avg: { rating: true } });
  console.log(`\n${total} comentarios · calificación promedio: ${avg._avg.rating?.toFixed(1) ?? '—'} ★\n`);

  for (const f of rows) {
    const who = f.users ? `${f.users.name} <${f.users.email}>` : 'anónimo';
    const stars = f.rating ? '★'.repeat(f.rating) + '☆'.repeat(5 - f.rating) : 'sin calificación';
    const when = f.created_at?.toISOString().replace('T', ' ').slice(0, 16);
    console.log(`#${f.id}  [${f.category}]  ${stars}  ${when}`);
    console.log(`   ${who} · app ${f.app_version ?? '?'} · ${f.device ?? '?'}`);
    console.log(`   ${f.message.replace(/\n/g, '\n   ')}\n`);
  }
} finally {
  await prisma.$disconnect();
}
