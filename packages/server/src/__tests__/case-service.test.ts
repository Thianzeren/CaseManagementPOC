import { PrismaClient, CaseStatus, StageStatus } from "@prisma/client";
import { CaseService } from "../services/case-service";
import { TaskService } from "../services/task-service";
import { NotificationService } from "../services/notification-service";
import { AuditService } from "../services/audit-service";

const prisma = new PrismaClient();

describe("CaseService", () => {
  let caseService: CaseService;
  let officerId: string;

  beforeAll(async () => {
    const notifService = new NotificationService(prisma);
    const auditService = new AuditService(prisma);
    const taskService = new TaskService(prisma, notifService, auditService);
    caseService = new CaseService(prisma, taskService, auditService);

    const officer = await prisma.user.findFirst({ where: { role: "CASE_OFFICER" } });
    officerId = officer!.id;
  });

  afterAll(async () => {
    await prisma.notification.deleteMany({});
    await prisma.auditLog.deleteMany({});
    await prisma.task.deleteMany({});
    await prisma.caseStage.deleteMany({});
    await prisma.case.deleteMany({});
    await prisma.$disconnect();
  });

  it("should create a case with all 11 stages", async () => {
    const newCase = await caseService.createCase({
      title: "Test Case",
      description: "Testing case creation",
      createdById: officerId,
    });

    expect(newCase.status).toBe("IN_PROGRESS");
    expect(newCase.stages).toHaveLength(11);
    expect(newCase.stages[0].status).toBe("IN_PROGRESS");
    expect(newCase.stages[1].status).toBe("PENDING");
  });

  it("should create initial tasks for stage 1", async () => {
    const cases = await prisma.case.findFirst({
      include: { stages: true, tasks: true },
    });
    const stage1Tasks = cases!.tasks.filter(
      (t) => t.stageId === cases!.stages.find((s) => s.stageNumber === 1)?.id
    );
    expect(stage1Tasks.length).toBeGreaterThan(0);
  });

  it("should advance to parallel stages after stage 1 completion", async () => {
    const testCase = await prisma.case.findFirst({
      include: { stages: true, tasks: true },
    });
    const stage1 = testCase!.stages.find((s) => s.stageNumber === 1)!;

    // Complete all stage 1 tasks
    const stage1Tasks = testCase!.tasks.filter((t) => t.stageId === stage1.id);
    for (const task of stage1Tasks) {
      await prisma.task.update({
        where: { id: task.id },
        data: { status: "COMPLETED", completedAt: new Date() },
      });
    }

    // Advance
    const advanced = await caseService.tryAdvanceStage(testCase!.id, 1, officerId);
    expect(advanced).toBe(true);

    // Check stages 2, 3, 4 are now IN_PROGRESS
    const updated = await prisma.case.findFirst({
      where: { id: testCase!.id },
      include: { stages: { orderBy: { stageNumber: "asc" } } },
    });
    expect(updated!.stages[1].status).toBe("IN_PROGRESS"); // stage 2
    expect(updated!.stages[2].status).toBe("IN_PROGRESS"); // stage 3
    expect(updated!.stages[3].status).toBe("IN_PROGRESS"); // stage 4
  });
});
