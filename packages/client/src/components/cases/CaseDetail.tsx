import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CaseDetail as CaseDetailType } from "../../types";
import { StageTracker } from "./StageTracker";
import { CaseTaskSection } from "./CaseTaskSection";
import { CaseDocSection } from "./CaseDocSection";
import { StatusBadge } from "../shared/StatusBadge";
import { api } from "../../api/client";

interface Props {
  caseData: CaseDetailType;
}

export function CaseDetail({ caseData }: Props) {
  const queryClient = useQueryClient();

  const advanceStage = useMutation({
    mutationFn: (stageNumber: number) =>
      api(`/cases/${caseData.id}/advance-stage`, {
        method: "POST",
        body: JSON.stringify({ stageNumber }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case", caseData.id] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const tasksByStage = caseData.stages.map((stage) => ({
    stage,
    tasks: caseData.tasks.filter((t) => t.stageId === stage.id),
  }));

  function canAdvance(stageNumber: number): boolean {
    const entry = tasksByStage.find((s) => s.stage.stageNumber === stageNumber);
    if (!entry || entry.stage.status !== "IN_PROGRESS") return false;
    return entry.tasks.length > 0 && entry.tasks.every((t) => t.status === "COMPLETED");
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{caseData.caseNumber}</h1>
          <StatusBadge status={caseData.status} />
        </div>
        <p className="mt-1 text-lg text-gray-700">{caseData.title}</p>
        {caseData.description && (
          <p className="mt-1 text-sm text-gray-500">{caseData.description}</p>
        )}
        <p className="mt-2 text-xs text-gray-400">
          Created by {caseData.createdBy.name} on{" "}
          {new Date(caseData.createdAt).toLocaleDateString()}
        </p>
      </div>

      <StageTracker stages={caseData.stages} />

      {tasksByStage
        .filter((s) => s.stage.status === "IN_PROGRESS")
        .map(({ stage, tasks }) => (
          <CaseTaskSection
            key={stage.id}
            caseId={caseData.id}
            stage={stage}
            tasks={tasks}
            onAdvance={(n) => advanceStage.mutate(n)}
            canAdvance={canAdvance(stage.stageNumber)}
          />
        ))}

      <CaseDocSection documents={caseData.documents} vouchers={caseData.vouchers} />
    </div>
  );
}
