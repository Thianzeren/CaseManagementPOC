// packages/server/src/__tests__/notification-service.test.ts
import { PrismaClient } from "@prisma/client";
import { NotificationService } from "../services/notification-service";

const prisma = new PrismaClient();

describe("NotificationService", () => {
  let notifService: NotificationService;
  let userId: string;

  beforeAll(async () => {
    notifService = new NotificationService(prisma);
    const user = await prisma.user.findFirst();
    userId = user!.id;
  });

  afterAll(async () => {
    await prisma.notification.deleteMany({});
    await prisma.$disconnect();
  });

  it("should create a notification", async () => {
    const notif = await notifService.create({
      userId,
      title: "New Task",
      message: "You have been assigned a task",
    });
    expect(notif.userId).toBe(userId);
    expect(notif.read).toBe(false);
  });

  it("should get unread notifications for a user", async () => {
    const unread = await notifService.getUnread(userId);
    expect(unread.length).toBeGreaterThan(0);
  });

  it("should mark a notification as read", async () => {
    const notif = await notifService.create({
      userId,
      title: "Test",
      message: "Test",
    });
    const updated = await notifService.markRead(notif.id);
    expect(updated.read).toBe(true);
  });

  it("should notify all users with a given role", async () => {
    const created = await notifService.notifyRole("CASE_OFFICER", {
      title: "Role Notification",
      message: "All officers",
    });
    expect(created.length).toBeGreaterThan(0);
  });
});
