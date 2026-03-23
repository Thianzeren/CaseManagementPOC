export type Role =
  | "CASE_OFFICER"
  | "SUPERVISOR"
  | "DOCUMENT_TEAM"
  | "SEARCH_TEAM_1"
  | "SEARCH_TEAM_2"
  | "CUSTOMER";

export type CaseStatus = "OPEN" | "IN_PROGRESS" | "PENDING_APPROVAL" | "APPROVED" | "CLOSED";
export type StageStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED" | "SKIPPED";
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type TaskType = "IN_APP" | "EXTERNAL_SYSTEM" | "MANUAL";
export type VoucherStatus = "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "SENT_TO_FINANCE";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface CaseStage {
  id: string;
  stageNumber: number;
  name: string;
  status: StageStatus;
  startedAt: string | null;
  completedAt: string | null;
}

export interface Task {
  id: string;
  caseId: string;
  stageId: string;
  type: TaskType;
  title: string;
  description: string | null;
  assignedRole: Role;
  assignedTo: User | null;
  status: TaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  metadata: Record<string, unknown> | null;
  stage?: CaseStage;
  case?: CaseSummary;
}

export interface CaseSummary {
  id: string;
  caseNumber: string;
  title: string;
  status: CaseStatus;
  currentStage: number;
  createdAt: string;
}

export interface CaseDetail extends CaseSummary {
  description: string | null;
  stages: CaseStage[];
  tasks: Task[];
  vouchers: Voucher[];
  documents: CaseDocument[];
  createdBy: User;
}

export interface Voucher {
  id: string;
  caseId: string;
  taskId: string;
  voucherNumber: string;
  description: string;
  amount: number;
  payeeName: string;
  status: VoucherStatus;
  approvedBy: User | null;
  approvedAt: string | null;
  sentToFinanceAt: string | null;
}

export interface CaseDocument {
  id: string;
  caseId: string;
  title: string;
  fileName: string;
  fileType: string;
  isGenerated: boolean;
  signatures: Signature[];
  createdAt: string;
}

export interface Signature {
  id: string;
  documentId: string;
  signedBy: User;
  role: Role;
  signatureData: string;
  signedAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  caseId: string | null;
  read: boolean;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  action: string;
  details: Record<string, unknown> | null;
  performedBy: User;
  performedAt: string;
}

export const ROLE_LABELS: Record<Role, string> = {
  CASE_OFFICER: "Case Officer",
  SUPERVISOR: "Supervisor",
  DOCUMENT_TEAM: "Document Team",
  SEARCH_TEAM_1: "Search Team 1",
  SEARCH_TEAM_2: "Search Team 2",
  CUSTOMER: "Customer",
};
