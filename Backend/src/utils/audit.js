import prisma from '../db/prisma.js';

// Registra una acción de administrador en admin_audit_logs.
// Nunca lanza: un fallo de auditoría no debe romper la operación principal.
export const logAudit = async (req, { table, recordId, action, description }) => {
  try {
    await prisma.admin_audit_logs.create({
      data: {
        user_id: req.user?.id ?? null,
        target_table: table,
        record_id: recordId ?? null,
        action,
        description
      }
    });
  } catch (error) {
    console.error('[logAudit]', error);
  }
};
