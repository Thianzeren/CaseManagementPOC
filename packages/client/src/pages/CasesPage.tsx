import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { CaseSummary } from "../types";
import { CaseList } from "../components/cases/CaseList";
import { CaseCreateForm } from "../components/cases/CaseCreateForm";

export function CasesPage() {
  const [showCreate, setShowCreate] = useState(false);

  const { data: cases = [] } = useQuery({
    queryKey: ["cases"],
    queryFn: () => api<CaseSummary[]>("/cases"),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cases</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + New Case
        </button>
      </div>
      <CaseList cases={cases} />
      {showCreate && <CaseCreateForm onClose={() => setShowCreate(false)} />}
    </div>
  );
}
