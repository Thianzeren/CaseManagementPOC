import { PrismaClient } from "@prisma/client";
import { CaseService } from "../services/case-service";
import { TaskService } from "../services/task-service";
import { NotificationService } from "../services/notification-service";
import { AuditService } from "../services/audit-service";

const prisma = new PrismaClient();

describe("E2E: Full Case Workflow", () => {
  let caseService: CaseService;
  let taskService: TaskService;
  let users: Record<string, string>;

  beforeAll(async () => {
    const notif = new NotificationService(prisma);
    const audit = new AuditService(prisma);
    taskService = new TaskService(prisma, notif, audit);
    caseService = new CaseService(prisma, taskService, audit);

    const allUsers = await prisma.user.findMany();
    users = {};
    for (const u of allUsers) {
      users[u.role] = u.id;
    }
  });

  afterAll(async () => {
    await prisma.signature.deleteMany({});
    await prisma.document.deleteMany({});
    await prisma.voucher.deleteMany({});
    await prisma.notification.deleteMany({});
    await prisma.auditLog.deleteMany({});
    await prisma.task.deleteMany({});
    await prisma.caseStage.deleteMany({});
    await prisma.case.deleteMany({});
    await prisma.$disconnect();
  });

  it("should walk a case from creation to closure through all 11 stages", async () => {
    // 1. Create case
    const newCase = await caseService.createCase({
      title: "E2E Test Case",
      description: "Full workflow test",
      createdById: users.CASE_OFFICER,
    });
    expect(newCase.status).toBe("IN_PROGRESS");
    const caseId = newCase.id;

    // Helper: complete all tasks for a stage and advance
    async function completeStageAndAdvance(stageNumber: number) {
      const tasks = await prisma.task.findMany({
        where: {
          caseId,
          stage: { stageNumber },
          status: { not: "COMPLETED" },
        },
      });
      for (const task of tasks) {
        await taskService.completeTask(task.id, users[task.assignedRole] || users.CASE_OFFICER);
      }
      return caseService.tryAdvanceStage(caseId, stageNumber, users.CASE_OFFICER);
    }

    // Stage 1: Data Collation
    let advanced = await completeStageAndAdvance(1);
    expect(advanced).toBe(true);

    // Stages 2, 3, 4 run in parallel — complete in any order
    await completeStageAndAdvance(3);
    await completeStageAndAdvance(4);
    advanced = await completeStageAndAdvance(2); // last parallel
    expect(advanced).toBe(true);

    // Stages 5 through 11 — sequential
    for (let stage = 5; stage <= 11; stage++) {
      advanced = await completeStageAndAdvance(stage);
      expect(advanced).toBe(true);
    }

    // Verify case is closed
    const closedCase = await prisma.case.findUnique({ where: { id: caseId } });
    expect(closedCase!.status).toBe("CLOSED");

    // Verify all 11 stages are completed
    const stages = await prisma.caseStage.findMany({
      where: { caseId },
      orderBy: { stageNumber: "asc" },
    });
    expect(stages).toHaveLength(11);
    expect(stages.every((s) => s.status === "COMPLETED")).toBe(true);

    // Verify audit trail exists
    const auditLogs = await prisma.auditLog.findMany({ where: { caseId } });
    expect(auditLogs.length).toBeGreaterThan(10);
  }, 30000);
});
