import { Role, TaskType } from "@prisma/client";

export interface StageDefinition {
  stageNumber: number;
  name: string;
  description: string;
  parallelGroup: number | null;
  tasks: StageTaskDef[];
}

export interface StageTaskDef {
  title: string;
  description: string;
  assignedRole: Role;
  type: TaskType;
}

export const STAGE_DEFINITIONS: StageDefinition[] = [
  {
    stageNumber: 1,
    name: "Data Collation & Verification",
    description: "Gather and verify all required case data",
    parallelGroup: null,
    tasks: [
      {
        title: "Collate case data",
        description: "Gather all relevant data for the case from available sources",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
      {
        title: "Verify data accuracy",
        description: "Cross-check all collated data for accuracy and completeness",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
    ],
  },
  {
    stageNumber: 2,
    name: "Voucher for External Services",
    description: "Create and route payment voucher for external service fees",
    parallelGroup: 1,
    tasks: [
      {
        title: "Create payment voucher",
        description: "Prepare voucher for external service payment approval",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
      {
        title: "Route voucher for approval",
        description: "Send voucher through approval chain",
        assignedRole: Role.SUPERVISOR,
        type: TaskType.IN_APP,
      },
    ],
  },
  {
    stageNumber: 3,
    name: "Online Search Request",
    description: "Request internal search team to perform online checks",
    parallelGroup: 1,
    tasks: [
      {
        title: "Raise search request",
        description: "Submit request to Search Team 1 for online search",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
      {
        title: "Perform online search",
        description: "Execute online search and record findings",
        assignedRole: Role.SEARCH_TEAM_1,
        type: TaskType.EXTERNAL_SYSTEM,
      },
      {
        title: "Thorough search verification",
        description: "Perform deeper verification checks",
        assignedRole: Role.SEARCH_TEAM_2,
        type: TaskType.EXTERNAL_SYSTEM,
      },
    ],
  },
  {
    stageNumber: 4,
    name: "Document Retrieval",
    description: "Request document team to retrieve required documents",
    parallelGroup: 1,
    tasks: [
      {
        title: "Raise document retrieval request",
        description: "Submit request to Document Team for required documents",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
      {
        title: "Retrieve documents",
        description: "Locate and retrieve requested documents from archives",
        assignedRole: Role.DOCUMENT_TEAM,
        type: TaskType.MANUAL,
      },
    ],
  },
  {
    stageNumber: 5,
    name: "Document Creation",
    description: "Create new documents based on collated data and search results",
    parallelGroup: null,
    tasks: [
      {
        title: "Create case documents",
        description: "Generate required documents from templates using case data",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
    ],
  },
  {
    stageNumber: 6,
    name: "Supervisor Review",
    description: "Route case and documents to supervisor for approval",
    parallelGroup: null,
    tasks: [
      {
        title: "Review case for approval",
        description: "Review all case documents, data, and search results",
        assignedRole: Role.SUPERVISOR,
        type: TaskType.IN_APP,
      },
    ],
  },
  {
    stageNumber: 7,
    name: "Supervisor E-Signature",
    description: "Supervisor signs approved documents electronically",
    parallelGroup: null,
    tasks: [
      {
        title: "E-sign documents",
        description: "Apply electronic signature to approved case documents",
        assignedRole: Role.SUPERVISOR,
        type: TaskType.IN_APP,
      },
    ],
  },
  {
    stageNumber: 8,
    name: "Customer Signature",
    description: "Obtain customer signature on documents",
    parallelGroup: null,
    tasks: [
      {
        title: "Arrange customer signing",
        description: "Schedule and coordinate with customer for document signing",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.MANUAL,
      },
      {
        title: "Customer signs documents",
        description: "Customer reviews and signs required documents in person",
        assignedRole: Role.CUSTOMER,
        type: TaskType.MANUAL,
      },
    ],
  },
  {
    stageNumber: 9,
    name: "Storage Payment Voucher",
    description: "Create voucher for document storage service payment",
    parallelGroup: null,
    tasks: [
      {
        title: "Create storage voucher",
        description: "Prepare voucher for document storage service fees",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
      {
        title: "Approve storage voucher",
        description: "Review and approve storage payment voucher",
        assignedRole: Role.SUPERVISOR,
        type: TaskType.IN_APP,
      },
    ],
  },
  {
    stageNumber: 10,
    name: "Document Storage",
    description: "Send signed documents to external storage",
    parallelGroup: null,
    tasks: [
      {
        title: "Send documents to storage",
        description: "Package and dispatch documents to storage facility",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.MANUAL,
      },
      {
        title: "Confirm storage receipt",
        description: "Verify storage facility has received and catalogued documents",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.EXTERNAL_SYSTEM,
      },
    ],
  },
  {
    stageNumber: 11,
    name: "Case Closure",
    description: "Final review and closure of the case",
    parallelGroup: null,
    tasks: [
      {
        title: "Final case review",
        description: "Verify all stages complete and documentation in order",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
      {
        title: "Close case",
        description: "Mark case as closed in the system",
        assignedRole: Role.CASE_OFFICER,
        type: TaskType.IN_APP,
      },
    ],
  },
];

const PARALLEL_STAGES = [2, 3, 4];

export function isStageParallel(stageNumber: number): boolean {
  return PARALLEL_STAGES.includes(stageNumber);
}

export function getParallelGroup(stageNumber: number): number[] | null {
  if (PARALLEL_STAGES.includes(stageNumber)) {
    return [...PARALLEL_STAGES];
  }
  return null;
}

export function canAdvanceFromParallel(completedStages: number[]): boolean {
  return PARALLEL_STAGES.every((s) => completedStages.includes(s));
}

interface NextStageContext {
  completedParallel?: number[];
}

export function getNextStages(
  completedStage: number,
  context?: NextStageContext
): number[] | null {
  if (completedStage === 11) return null;
  if (completedStage === 1) return [...PARALLEL_STAGES];
  if (isStageParallel(completedStage)) {
    const completed = context?.completedParallel || [];
    const allDone = canAdvanceFromParallel(completed);
    return allDone ? [5] : null;
  }
  return [completedStage + 1];
}

export function getStageDefinition(stageNumber: number): StageDefinition | undefined {
  return STAGE_DEFINITIONS.find((s) => s.stageNumber === stageNumber);
}
