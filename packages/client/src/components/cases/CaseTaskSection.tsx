import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CaseStage, Task } from "../../types";
import { StatusBadge } from "../shared/StatusBadge";
import { api } from "../../api/client";
import { useUserStore } from "../../hooks/useCurrentUser";

interface Props {
  caseId: string;
  stage: CaseStage;
  tasks: Task[];
  onAdvance: (stageNumber: number) => void;
  canAdvance: boolean;
}

export function CaseTaskSection({ caseId, stage, tasks, onAdvance, canAdvance }: Props) {
  const { user } = useUserStore();
  const queryClient = useQueryClient();

  const completeTask = useMutation({
    mutationFn: (taskId: string) =>
      api(`/tasks/${taskId}/complete`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case", caseId] });
    },
  });

  return (
    <div className="rounded-lg border bg-white shadow-sm">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <h2 className="font-semibold text-gray-900">
            Stage {stage.stageNumber}: {stage.name}
          </h2>
          <StatusBadge status={stage.status} />
        </div>
        {canAdvance && (
          <button
            onClick={() => onAdvance(stage.stageNumber)}
            className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
          >
            Advance Stage
          </button>
        )}
      </div>
      <div className="divide-y">
        {tasks.map((task) => (
          <div key={task.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">{task.title}</p>
              <p className="text-xs text-gray-500">{task.description}</p>
              <div className="mt-1 flex gap-2">
                <StatusBadge status={task.type} />
                <span className="text-xs text-gray-400">
                  Assigned: {task.assignedRole.replace(/_/g, " ")}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={task.status} />
              {task.status !== "COMPLETED" && task.assignedRole === user?.role && (
                <button
                  onClick={() => completeTask.mutate(task.id)}
                  disabled={completeTask.isPending}
                  className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Complete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
