// packages/server/src/services/audit-service.ts
import { PrismaClient, AuditLog } from "@prisma/client";

interface LogInput {
  action: string;
  performedById: string;
  caseId?: string;
  details?: Record<string, unknown>;
}

export class AuditService {
  constructor(private prisma: PrismaClient) {}

  async log(input: LogInput): Promise<AuditLog> {
    return this.prisma.auditLog.create({
      data: {
        action: input.action,
        performedById: input.performedById,
        caseId: input.caseId,
        details: input.details ? (input.details as object) : undefined,
      },
    });
  }

  async getByCaseId(caseId: string): Promise<AuditLog[]> {
    return this.prisma.auditLog.findMany({
      where: { caseId },
      orderBy: { performedAt: "desc" },
      include: { performedBy: true },
    });
  }
}
