import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { useUserStore } from "./hooks/useCurrentUser";
import { DashboardPage } from "./pages/DashboardPage";
import { CasesPage } from "./pages/CasesPage";
import { CaseDetailPage } from "./pages/CaseDetailPage";
import { TasksPage } from "./pages/TasksPage";
import { AuditLogPage } from "./pages/AuditLogPage";

export default function App() {
  const { loadUsers, user } = useUserStore();

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/cases" element={<CasesPage />} />
        <Route path="/cases/:id" element={<CaseDetailPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/audit" element={<AuditLogPage />} />
      </Routes>
    </AppShell>
  );
}
