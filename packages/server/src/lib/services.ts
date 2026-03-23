import { prisma } from "./prisma";
import { AuditService } from "../services/audit-service";
import { NotificationService } from "../services/notification-service";
import { TaskService } from "../services/task-service";
import { CaseService } from "../services/case-service";
import { VoucherService } from "../services/voucher-service";
import { DocumentService } from "../services/document-service";
import { SignatureService } from "../services/signature-service";
import { ReminderService } from "../services/reminder-service";

export const auditService = new AuditService(prisma);
export const notificationService = new NotificationService(prisma);
export const taskService = new TaskService(prisma, notificationService, auditService);
export const caseService = new CaseService(prisma, taskService, auditService);
export const voucherService = new VoucherService(prisma, notificationService, auditService);
export const documentService = new DocumentService(prisma, auditService);
export const signatureService = new SignatureService(prisma, auditService);
export const reminderService = new ReminderService(prisma, notificationService);
