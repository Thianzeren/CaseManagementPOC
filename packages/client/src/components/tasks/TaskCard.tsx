import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Task } from "../../types";
import { StatusBadge } from "../shared/StatusBadge";
import { api } from "../../api/client";
import { useUserStore } from "../../hooks/useCurrentUser";

interface Props {
  task: Task;
}

export function TaskCard({ task }: Props) {
  const { user } = useUserStore();
  const queryClient = useQueryClient();

  const complete = useMutation({
    mutationFn: () => api(`/tasks/${task.id}/complete`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const canComplete = task.status !== "COMPLETED" && task.assignedRole === user?.role;

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-gray-900">{task.title}</p>
          {task.description && <p className="text-xs text-gray-500">{task.description}</p>}
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={task.type} />
            <StatusBadge status={task.status} />
          </div>
          {task.case && (
            <Link to={`/cases/${task.caseId}`} className="text-xs text-blue-600 hover:underline">
              {task.case.caseNumber}: {task.case.title}
            </Link>
          )}
          {task.stage && (
            <p className="text-xs text-gray-400">
              Stage {task.stage.stageNumber}: {task.stage.name}
            </p>
          )}
        </div>
        {canComplete && (
          <button
            onClick={() => complete.mutate()}
            disabled={complete.isPending}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Complete
          </button>
        )}
      </div>
    </div>
  );
}
