// packages/server/src/services/task-service.ts
import { PrismaClient, Task, Role, TaskType, TaskStatus, Prisma } from "@prisma/client";
import { NotificationService } from "./notification-service";
import { AuditService } from "./audit-service";

interface CreateTaskInput {
  caseId: string;
  stageId: string;
  title: string;
  description?: string;
  assignedRole: Role;
  type: TaskType | string;
  assignedToId?: string;
  dueDate?: Date;
  metadata?: Record<string, unknown>;
  createdById: string;
}

export class TaskService {
  constructor(
    private prisma: PrismaClient,
    private notifications: NotificationService,
    private audit: AuditService
  ) {}

  async createTask(input: CreateTaskInput): Promise<Task> {
    const task = await this.prisma.task.create({
      data: {
        caseId: input.caseId,
        stageId: input.stageId,
        title: input.title,
        description: input.description,
        assignedRole: input.assignedRole,
        type: input.type as TaskType,
        assignedToId: input.assignedToId,
        dueDate: input.dueDate,
        metadata: input.metadata ? (input.metadata as Prisma.InputJsonValue) : undefined,
      },
    });

    await this.notifications.notifyRole(input.assignedRole, {
      title: "New Task Assigned",
      message: `Task "${task.title}" has been assigned to your role`,
      caseId: input.caseId,
    });

    await this.audit.log({
      action: "TASK_CREATED",
      performedById: input.createdById,
      caseId: input.caseId,
      details: { taskId: task.id, title: task.title, assignedRole: input.assignedRole },
    });

    return task;
  }

  async completeTask(taskId: string, userId: string): Promise<Task> {
    const task = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    await this.audit.log({
      action: "TASK_COMPLETED",
      performedById: userId,
      caseId: task.caseId,
      details: { taskId: task.id, title: task.title },
    });

    return task;
  }

  async getTasksByRole(role: Role, status?: TaskStatus): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: { assignedRole: role, ...(status ? { status } : {}) },
      include: { case: true, stage: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async getTasksByCase(caseId: string): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: { caseId },
      include: { stage: true, assignedTo: true },
      orderBy: [{ stage: { stageNumber: "asc" } }, { createdAt: "asc" }],
    });
  }

  async getTasksByUser(userId: string, status?: TaskStatus): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: { assignedToId: userId, ...(status ? { status } : {}) },
      include: { case: true, stage: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async areAllStageTasksComplete(stageId: string): Promise<boolean> {
    const total = await this.prisma.task.count({ where: { stageId } });
    if (total === 0) return false;

    const incomplete = await this.prisma.task.count({
      where: {
        stageId,
        status: { not: TaskStatus.COMPLETED },
      },
    });
    return incomplete === 0;
  }

  async assignTask(taskId: string, userId: string, assignedById: string): Promise<Task> {
    const task = await this.prisma.task.update({
      where: { id: taskId },
      data: { assignedToId: userId, status: TaskStatus.IN_PROGRESS },
    });

    await this.notifications.create({
      userId,
      title: "Task Assigned to You",
      message: `You have been assigned: "${task.title}"`,
      caseId: task.caseId,
    });

    await this.audit.log({
      action: "TASK_ASSIGNED",
      performedById: assignedById,
      caseId: task.caseId,
      details: { taskId, assignedTo: userId },
    });

    return task;
  }
}
