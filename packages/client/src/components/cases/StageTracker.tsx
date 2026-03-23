import { CaseStage } from "../../types";

interface Props {
  stages: CaseStage[];
}

const STAGE_COLORS: Record<string, { bg: string; border: string; text: string; line: string }> = {
  COMPLETED: { bg: "bg-green-500", border: "border-green-500", text: "text-white", line: "bg-green-500" },
  IN_PROGRESS: { bg: "bg-blue-500", border: "border-blue-500", text: "text-white", line: "bg-gray-300" },
  PENDING: { bg: "bg-white", border: "border-gray-300", text: "text-gray-400", line: "bg-gray-300" },
  BLOCKED: { bg: "bg-red-100", border: "border-red-500", text: "text-red-600", line: "bg-gray-300" },
  SKIPPED: { bg: "bg-gray-100", border: "border-gray-300", text: "text-gray-400", line: "bg-gray-300" },
};

export function StageTracker({ stages }: Props) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-white p-4">
      <div className="flex items-start gap-0">
        {stages.map((stage, i) => {
          const colors = STAGE_COLORS[stage.status] || STAGE_COLORS.PENDING;
          const icon = stage.status === "COMPLETED" ? "\u2713" : stage.stageNumber;
          return (
            <div key={stage.id} className="flex items-start">
              <div className="flex flex-col items-center" style={{ minWidth: 80 }}>
                <div className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold ${colors.bg} ${colors.border} ${colors.text}`}>
                  {icon}
                </div>
                <p className="mt-1 text-center text-xs font-medium text-gray-700" style={{ maxWidth: 80 }}>
                  {stage.name}
                </p>
                {[2, 3, 4].includes(stage.stageNumber) && (
                  <span className="mt-0.5 rounded bg-blue-100 px-1 text-[10px] text-blue-600">parallel</span>
                )}
              </div>
              {i < stages.length - 1 && (
                <div className={`mt-3.5 h-0.5 w-6 ${colors.line}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
