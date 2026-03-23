import { PrismaClient, TaskStatus } from "@prisma/client";
import { NotificationService } from "./notification-service";

export class ReminderService {
  constructor(
    private prisma: PrismaClient,
    private notifications: NotificationService
  ) {}

  async checkOverdueTasks(): Promise<number> {
    const overdue = await this.prisma.task.findMany({
      where: {
        status: { in: [TaskStatus.PENDING, TaskStatus.IN_PROGRESS] },
        dueDate: { lt: new Date() },
      },
      include: { case: true, assignedTo: true },
    });

    let reminded = 0;
    for (const task of overdue) {
      if (task.assignedToId) {
        await this.notifications.create({
          userId: task.assignedToId,
          title: "Overdue Task Reminder",
          message: `Task "${task.title}" on case ${task.case.caseNumber} is overdue`,
          caseId: task.caseId,
        });
      } else {
        await this.notifications.notifyRole(task.assignedRole, {
          title: "Overdue Task Reminder",
          message: `Task "${task.title}" on case ${task.case.caseNumber} is overdue`,
          caseId: task.caseId,
        });
      }
      reminded++;
    }
    return reminded;
  }
}
