// packages/server/src/__tests__/audit-service.test.ts
import { PrismaClient } from "@prisma/client";
import { AuditService } from "../services/audit-service";

const prisma = new PrismaClient();

describe("AuditService", () => {
  let auditService: AuditService;
  let userId: string;

  beforeAll(async () => {
    auditService = new AuditService(prisma);
    const user = await prisma.user.findFirst();
    userId = user!.id;
  });

  afterAll(async () => {
    await prisma.auditLog.deleteMany({});
    await prisma.$disconnect();
  });

  it("should log an audit entry", async () => {
    const log = await auditService.log({
      action: "CASE_CREATED",
      performedById: userId,
      details: { caseNumber: "TEST-001" },
    });
    expect(log.action).toBe("CASE_CREATED");
    expect(log.performedById).toBe(userId);
  });

  it("should query logs by caseId", async () => {
    const logs = await auditService.getByCaseId("nonexistent");
    expect(logs).toEqual([]);
  });
});
