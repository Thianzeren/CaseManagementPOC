import { PrismaClient, Voucher, VoucherStatus } from "@prisma/client";
import { NotificationService } from "./notification-service";
import { AuditService } from "./audit-service";

interface CreateVoucherInput {
  caseId: string;
  taskId: string;
  description: string;
  amount: number;
  payeeName: string;
  createdById: string;
}

export class VoucherService {
  constructor(
    private prisma: PrismaClient,
    private notifications: NotificationService,
    private audit: AuditService
  ) {}

  private async nextVoucherNumber(): Promise<string> {
    const last = await this.prisma.voucher.findFirst({
      orderBy: { createdAt: "desc" },
      select: { voucherNumber: true },
    });
    const lastNum = last ? parseInt(last.voucherNumber.replace("VCH-", ""), 10) : 0;
    return `VCH-${String(lastNum + 1).padStart(6, "0")}`;
  }

  async create(input: CreateVoucherInput): Promise<Voucher> {
    const voucherNumber = await this.nextVoucherNumber();
    const voucher = await this.prisma.voucher.create({
      data: {
        caseId: input.caseId,
        taskId: input.taskId,
        voucherNumber,
        description: input.description,
        amount: input.amount,
        payeeName: input.payeeName,
      },
    });
    await this.audit.log({
      action: "VOUCHER_CREATED",
      performedById: input.createdById,
      caseId: input.caseId,
      details: { voucherId: voucher.id, amount: input.amount },
    });
    return voucher;
  }

  async submitForApproval(voucherId: string, userId: string): Promise<Voucher> {
    const voucher = await this.prisma.voucher.update({
      where: { id: voucherId },
      data: { status: VoucherStatus.PENDING_APPROVAL },
    });
    await this.notifications.notifyRole("SUPERVISOR", {
      title: "Voucher Pending Approval",
      message: `Voucher ${voucher.voucherNumber} ($${voucher.amount}) requires approval`,
      caseId: voucher.caseId,
    });
    await this.audit.log({
      action: "VOUCHER_SUBMITTED",
      performedById: userId,
      caseId: voucher.caseId,
      details: { voucherId },
    });
    return voucher;
  }

  async approve(voucherId: string, supervisorId: string): Promise<Voucher> {
    const voucher = await this.prisma.voucher.update({
      where: { id: voucherId },
      data: {
        status: VoucherStatus.APPROVED,
        approvedById: supervisorId,
        approvedAt: new Date(),
      },
    });
    await this.audit.log({
      action: "VOUCHER_APPROVED",
      performedById: supervisorId,
      caseId: voucher.caseId,
      details: { voucherId },
    });
    return voucher;
  }

  async reject(voucherId: string, supervisorId: string, reason?: string): Promise<Voucher> {
    const voucher = await this.prisma.voucher.update({
      where: { id: voucherId },
      data: { status: VoucherStatus.REJECTED },
    });
    await this.audit.log({
      action: "VOUCHER_REJECTED",
      performedById: supervisorId,
      caseId: voucher.caseId,
      details: { voucherId, reason },
    });
    return voucher;
  }

  async sendToFinance(voucherId: string, userId: string): Promise<Voucher> {
    const voucher = await this.prisma.voucher.update({
      where: { id: voucherId },
      data: {
        status: VoucherStatus.SENT_TO_FINANCE,
        sentToFinanceAt: new Date(),
      },
    });
    await this.audit.log({
      action: "VOUCHER_SENT_TO_FINANCE",
      performedById: userId,
      caseId: voucher.caseId,
      details: { voucherId, note: "Mock: would send to external finance system" },
    });
    return voucher;
  }

  async getByCase(caseId: string): Promise<Voucher[]> {
    return this.prisma.voucher.findMany({
      where: { caseId },
      include: { approvedBy: true, task: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async getPendingApproval(): Promise<Voucher[]> {
    return this.prisma.voucher.findMany({
      where: { status: VoucherStatus.PENDING_APPROVAL },
      include: { case: true, task: true },
      orderBy: { createdAt: "asc" },
    });
  }
}
