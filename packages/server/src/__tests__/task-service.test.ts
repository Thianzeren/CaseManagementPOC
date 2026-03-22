// packages/server/src/__tests__/task-service.test.ts
import { PrismaClient, Role, TaskStatus } from "@prisma/client";
import { TaskService } from "../services/task-service";
import { NotificationService } from "../services/notification-service";
import { AuditService } from "../services/audit-service";

const prisma = new PrismaClient();

describe("TaskService", () => {
  let taskService: TaskService;
  let caseId: string;
  let stageId: string;
  let officerUserId: string;

  beforeAll(async () => {
    const notifService = new NotificationService(prisma);
    const auditService = new AuditService(prisma);
    taskService = new TaskService(prisma, notifService, auditService);

    const officer = await prisma.user.findFirst({ where: { role: "CASE_OFFICER" } });
    officerUserId = officer!.id;

    // Create a test case and stage
    const testCase = await prisma.case.create({
      data: {
        caseNumber: "TST-001",
        title: "Test Case",
        createdById: officerUserId,
        stages: {
          create: { stageNumber: 1, name: "Test Stage" },
        },
      },
      include: { stages: true },
    });
    caseId = testCase.id;
    stageId = testCase.stages[0].id;
  });

  afterAll(async () => {
    await prisma.notification.deleteMany({});
    await prisma.auditLog.deleteMany({});
    await prisma.task.deleteMany({});
    await prisma.caseStage.deleteMany({});
    await prisma.case.deleteMany({});
    await prisma.$disconnect();
  });

  it("should create a task and notify assigned role", async () => {
    const task = await taskService.createTask({
      caseId,
      stageId,
      title: "Test task",
      description: "A test task",
      assignedRole: Role.CASE_OFFICER,
      type: "IN_APP",
      createdById: officerUserId,
    });
    expect(task.status).toBe("PENDING");
    expect(task.assignedRole).toBe("CASE_OFFICER");
  });

  it("should complete a task", async () => {
    const task = await taskService.createTask({
      caseId,
      stageId,
      title: "Completable task",
      assignedRole: Role.CASE_OFFICER,
      type: "IN_APP",
      createdById: officerUserId,
    });
    const completed = await taskService.completeTask(task.id, officerUserId);
    expect(completed.status).toBe("COMPLETED");
    expect(completed.completedAt).toBeTruthy();
  });

  it("should get tasks by role", async () => {
    const tasks = await taskService.getTasksByRole(Role.CASE_OFFICER);
    expect(tasks.length).toBeGreaterThan(0);
  });

  it("should check if all stage tasks are complete", async () => {
    const allDone = await taskService.areAllStageTasksComplete(stageId);
    expect(allDone).toBe(false); // incomplete task exists
  });
});
