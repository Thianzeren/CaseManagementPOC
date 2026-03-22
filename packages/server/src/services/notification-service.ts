// packages/server/src/services/notification-service.ts
import { PrismaClient, Notification, Role } from "@prisma/client";

interface CreateInput {
  userId: string;
  title: string;
  message: string;
  caseId?: string;
}

export class NotificationService {
  constructor(private prisma: PrismaClient) {}

  async create(input: CreateInput): Promise<Notification> {
    return this.prisma.notification.create({ data: input });
  }

  async getUnread(userId: string): Promise<Notification[]> {
    return this.prisma.notification.findMany({
      where: { userId, read: false },
      orderBy: { createdAt: "desc" },
    });
  }

  async getAll(userId: string, limit = 50): Promise<Notification[]> {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  async markRead(id: string): Promise<Notification> {
    return this.prisma.notification.update({
      where: { id },
      data: { read: true },
    });
  }

  async markAllRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  async notifyRole(
    role: string,
    notification: { title: string; message: string; caseId?: string }
  ): Promise<Notification[]> {
    const users = await this.prisma.user.findMany({
      where: { role: role as Role },
    });
    return Promise.all(
      users.map((user) =>
        this.create({ userId: user.id, ...notification })
      )
    );
  }
}
