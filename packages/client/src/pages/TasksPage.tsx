import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { Task, TaskStatus } from "../types";
import { TaskList } from "../components/tasks/TaskList";
import { useUserStore } from "../hooks/useCurrentUser";

const FILTERS: { label: string; value: TaskStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
];

export function TasksPage() {
  const [filter, setFilter] = useState<TaskStatus | "ALL">("ALL");
  const { user } = useUserStore();

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks", user?.id],
    queryFn: () => api<Task[]>("/tasks"),
  });

  const filtered = filter === "ALL" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              filter === f.value
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <TaskList tasks={filtered} />
    </div>
  );
}
