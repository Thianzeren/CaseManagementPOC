import { PrismaClient, Case, CaseStatus, StageStatus } from "@prisma/client";
import { TaskService } from "./task-service";
import { AuditService } from "./audit-service";
import {
  STAGE_DEFINITIONS,
  getNextStages,
  isStageParallel,
  getParallelGroup,
} from "./workflow-engine";

interface CreateCaseInput {
  title: string;
  description?: string;
  createdById: string;
}

export class CaseService {
  constructor(
    private prisma: PrismaClient,
    private taskService: TaskService,
    private audit: AuditService
  ) {}

  private async nextCaseNumber(): Promise<string> {
    const last = await this.prisma.case.findFirst({
      orderBy: { createdAt: "desc" },
      select: { caseNumber: true },
    });
    const lastNum = last ? parseInt(last.caseNumber.replace("CASE-", ""), 10) : 0;
    return `CASE-${String(lastNum + 1).padStart(6, "0")}`;
  }

  async createCase(input: CreateCaseInput) {
    const caseNumber = await this.nextCaseNumber();

    const newCase = await this.prisma.case.create({
      data: {
        caseNumber,
        title: input.title,
        description: input.description,
        status: CaseStatus.IN_PROGRESS,
        createdById: input.createdById,
        stages: {
          create: STAGE_DEFINITIONS.map((sd) => ({
            stageNumber: sd.stageNumber,
            name: sd.name,
            status: sd.stageNumber === 1 ? StageStatus.IN_PROGRESS : StageStatus.PENDING,
            startedAt: sd.stageNumber === 1 ? new Date() : null,
          })),
        },
      },
      include: {
        stages: { orderBy: { stageNumber: "asc" } },
      },
    });

    await this.audit.log({
      action: "CASE_CREATED",
      performedById: input.createdById,
      caseId: newCase.id,
      details: { caseNumber },
    });

    // Spawn tasks for stage 1
    const stage1 = newCase.stages[0];
    const stage1Def = STAGE_DEFINITIONS[0];
    for (const taskDef of stage1Def.tasks) {
      await this.taskService.createTask({
        caseId: newCase.id,
        stageId: stage1.id,
        title: taskDef.title,
        description: taskDef.description,
        assignedRole: taskDef.assignedRole,
        type: taskDef.type,
        createdById: input.createdById,
      });
    }

    return this.prisma.case.findUniqueOrThrow({
      where: { id: newCase.id },
      include: {
        stages: { orderBy: { stageNumber: "asc" } },
        tasks: true,
      },
    });
  }

  async tryAdvanceStage(
    caseId: string,
    completedStageNumber: number,
    userId: string
  ): Promise<boolean> {
    const theCase = await this.prisma.case.findUniqueOrThrow({
      where: { id: caseId },
      include: { stages: { orderBy: { stageNumber: "asc" } } },
    });

    const stage = theCase.stages.find((s) => s.stageNumber === completedStageNumber);
    if (!stage) return false;

    const allDone = await this.taskService.areAllStageTasksComplete(stage.id);
    if (!allDone) return false;

    await this.prisma.caseStage.update({
      where: { id: stage.id },
      data: { status: StageStatus.COMPLETED, completedAt: new Date() },
    });

    let context;
    if (isStageParallel(completedStageNumber)) {
      const parallelGroup = getParallelGroup(completedStageNumber)!;
      const completedParallel = theCase.stages
        .filter(
          (s) =>
            parallelGroup.includes(s.stageNumber) &&
            (s.status === StageStatus.COMPLETED || s.stageNumber === completedStageNumber)
        )
        .map((s) => s.stageNumber);
      context = { completedParallel };
    }

    const nextStages = getNextStages(completedStageNumber, context);

    if (!nextStages) {
      if (completedStageNumber === 11) {
        await this.prisma.case.update({
          where: { id: caseId },
          data: { status: CaseStatus.CLOSED },
        });
        await this.audit.log({
          action: "CASE_CLOSED",
          performedById: userId,
          caseId,
        });
      }
      return true;
    }

    for (const nextStageNum of nextStages) {
      const nextStage = theCase.stages.find((s) => s.stageNumber === nextStageNum);
      if (!nextStage) continue;

      await this.prisma.caseStage.update({
        where: { id: nextStage.id },
        data: { status: StageStatus.IN_PROGRESS, startedAt: new Date() },
      });

      const stageDef = STAGE_DEFINITIONS.find((sd) => sd.stageNumber === nextStageNum);
      if (stageDef) {
        for (const taskDef of stageDef.tasks) {
          await this.taskService.createTask({
            caseId,
            stageId: nextStage.id,
            title: taskDef.title,
            description: taskDef.description,
            assignedRole: taskDef.assignedRole,
            type: taskDef.type,
            createdById: userId,
          });
        }
      }
    }

    await this.prisma.case.update({
      where: { id: caseId },
      data: { currentStage: Math.max(...nextStages) },
    });

    await this.audit.log({
      action: "STAGE_ADVANCED",
      performedById: userId,
      caseId,
      details: { from: completedStageNumber, to: nextStages },
    });

    return true;
  }

  async getById(caseId: string) {
    return this.prisma.case.findUnique({
      where: { id: caseId },
      include: {
        stages: { orderBy: { stageNumber: "asc" } },
        tasks: { include: { assignedTo: true, stage: true }, orderBy: { createdAt: "asc" } },
        vouchers: true,
        documents: { include: { signatures: true } },
        createdBy: true,
      },
    });
  }

  async listCases(status?: CaseStatus) {
    return this.prisma.case.findMany({
      where: status ? { status } : {},
      include: {
        stages: { orderBy: { stageNumber: "asc" } },
        createdBy: true,
        _count: { select: { tasks: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
  }
}
