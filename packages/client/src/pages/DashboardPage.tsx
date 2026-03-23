import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useUserStore } from "../hooks/useCurrentUser";
import { CaseSummary, Task, Voucher, ROLE_LABELS } from "../types";
import { StatusBadge } from "../components/shared/StatusBadge";

export function DashboardPage() {
  const { user } = useUserStore();

  const { data: cases = [] } = useQuery({
    queryKey: ["cases"],
    queryFn: () => api<CaseSummary[]>("/cases"),
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks", user?.id],
    queryFn: () => api<Task[]>("/tasks"),
  });

  const { data: pendingVouchers = [] } = useQuery({
    queryKey: ["vouchers", "pending"],
    queryFn: () => api<Voucher[]>("/vouchers/pending"),
    enabled: user?.role === "SUPERVISOR",
  });

  const activeCases = cases.filter((c) => c.status !== "CLOSED");
  const pendingTasks = tasks.filter((t) => t.status !== "COMPLETED");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">
          Welcome, {user?.name} — {ROLE_LABELS[user!.role]}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Active Cases</p>
          <p className="text-3xl font-bold text-gray-900">{activeCases.length}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Pending Tasks</p>
          <p className="text-3xl font-bold text-yellow-600">{pendingTasks.length}</p>
        </div>
        {user?.role === "SUPERVISOR" && (
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">Vouchers Awaiting Approval</p>
            <p className="text-3xl font-bold text-orange-600">{pendingVouchers.length}</p>
          </div>
        )}
      </div>

      <div className="rounded-lg border bg-white shadow-sm">
        <div className="border-b px-4 py-3">
          <h2 className="font-semibold text-gray-900">Your Pending Tasks</h2>
        </div>
        <div className="divide-y">
          {pendingTasks.slice(0, 10).map((task) => (
            <div key={task.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-gray-900">{task.title}</p>
                <p className="text-xs text-gray-500">
                  {task.case && (
                    <Link to={`/cases/${task.caseId}`} className="text-blue-600 hover:underline">
                      {task.case.caseNumber}
                    </Link>
                  )}
                  {task.stage && ` — Stage ${task.stage.stageNumber}: ${task.stage.name}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={task.type} />
                <StatusBadge status={task.status} />
              </div>
            </div>
          ))}
          {pendingTasks.length === 0 && (
            <p className="p-4 text-center text-sm text-gray-500">No pending tasks</p>
          )}
        </div>
      </div>
    </div>
  );
}
