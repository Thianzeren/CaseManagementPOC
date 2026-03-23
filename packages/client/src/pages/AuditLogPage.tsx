import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { CaseSummary, AuditEntry } from "../types";

export function AuditLogPage() {
  const [selectedCaseId, setSelectedCaseId] = useState<string>("");

  const { data: cases = [] } = useQuery({
    queryKey: ["cases"],
    queryFn: () => api<CaseSummary[]>("/cases"),
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ["audit", selectedCaseId],
    queryFn: () => api<AuditEntry[]>(`/cases/${selectedCaseId}/audit`),
    enabled: !!selectedCaseId,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>

      <div>
        <label className="block text-sm font-medium text-gray-700">Select Case</label>
        <select
          value={selectedCaseId}
          onChange={(e) => setSelectedCaseId(e.target.value)}
          className="mt-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">-- Select a case --</option>
          {cases.map((c) => (
            <option key={c.id} value={c.id}>
              {c.caseNumber}: {c.title}
            </option>
          ))}
        </select>
      </div>

      {selectedCaseId && (
        <div className="rounded-lg border bg-white shadow-sm">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold">Activity Timeline</h2>
          </div>
          <div className="divide-y">
            {auditLogs.map((log) => (
              <div key={log.id} className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    {log.action.replace(/_/g, " ")}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(log.performedAt).toLocaleString()}
                  </p>
                </div>
                <p className="text-xs text-gray-500">by {log.performedBy.name}</p>
                {log.details && (
                  <pre className="mt-1 rounded bg-gray-50 p-2 text-xs text-gray-600">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                )}
              </div>
            ))}
            {auditLogs.length === 0 && (
              <p className="p-4 text-center text-sm text-gray-500">No audit entries</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
