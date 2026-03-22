import { PrismaClient, VoucherStatus } from "@prisma/client";
import { VoucherService } from "../services/voucher-service";
import { NotificationService } from "../services/notification-service";
import { AuditService } from "../services/audit-service";

const prisma = new PrismaClient();

describe("VoucherService", () => {
  let voucherService: VoucherService;
  let caseId: string;
  let taskId: string;
  let officerId: string;
  let supervisorId: string;

  beforeAll(async () => {
    const notifService = new NotificationService(prisma);
    const auditService = new AuditService(prisma);
    voucherService = new VoucherService(prisma, notifService, auditService);

    const officer = await prisma.user.findFirst({ where: { role: "CASE_OFFICER" } });
    const supervisor = await prisma.user.findFirst({ where: { role: "SUPERVISOR" } });
    officerId = officer!.id;
    supervisorId = supervisor!.id;

    const testCase = await prisma.case.create({
      data: {
        caseNumber: "VCH-001",
        title: "Voucher Test Case",
        createdById: officerId,
        stages: {
          create: { stageNumber: 2, name: "Voucher Stage" },
        },
      },
      include: { stages: true },
    });
    caseId = testCase.id;

    const task = await prisma.task.create({
      data: {
        caseId,
        stageId: testCase.stages[0].id,
        title: "Create voucher",
        assignedRole: "CASE_OFFICER",
        type: "IN_APP",
      },
    });
    taskId = task.id;
  });

  afterAll(async () => {
    await prisma.voucher.deleteMany({});
    await prisma.notification.deleteMany({});
    await prisma.auditLog.deleteMany({});
    await prisma.task.deleteMany({});
    await prisma.caseStage.deleteMany({});
    await prisma.case.deleteMany({});
    await prisma.$disconnect();
  });

  it("should create a voucher", async () => {
    const voucher = await voucherService.create({
      caseId,
      taskId,
      description: "External search fee",
      amount: 150.0,
      payeeName: "External Services Ltd",
      createdById: officerId,
    });
    expect(voucher.status).toBe("DRAFT");
    expect(voucher.voucherNumber).toMatch(/^VCH-/);
  });

  it("should submit voucher for approval", async () => {
    const voucher = await prisma.voucher.findFirst({ where: { caseId } });
    const submitted = await voucherService.submitForApproval(voucher!.id, officerId);
    expect(submitted.status).toBe("PENDING_APPROVAL");
  });

  it("should approve a voucher", async () => {
    const voucher = await prisma.voucher.findFirst({ where: { caseId } });
    const approved = await voucherService.approve(voucher!.id, supervisorId);
    expect(approved.status).toBe("APPROVED");
    expect(approved.approvedById).toBe(supervisorId);
  });

  it("should send to finance (mock)", async () => {
    const voucher = await prisma.voucher.findFirst({ where: { caseId } });
    const sent = await voucherService.sendToFinance(voucher!.id, officerId);
    expect(sent.status).toBe("SENT_TO_FINANCE");
    expect(sent.sentToFinanceAt).toBeTruthy();
  });
});
