import { Link } from "react-router-dom";
import { CaseSummary } from "../../types";
import { StatusBadge } from "../shared/StatusBadge";

interface Props {
  cases: CaseSummary[];
}

export function CaseList({ cases }: Props) {
  return (
    <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Case #</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Title</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Stage</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {cases.map((c) => (
            <tr key={c.id} className="hover:bg-gray-50">
              <td className="whitespace-nowrap px-4 py-3">
                <Link to={`/cases/${c.id}`} className="text-sm font-medium text-blue-600 hover:underline">
                  {c.caseNumber}
                </Link>
              </td>
              <td className="px-4 py-3 text-sm text-gray-900">{c.title}</td>
              <td className="px-4 py-3 text-sm text-gray-500">Stage {c.currentStage} / 11</td>
              <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
              <td className="px-4 py-3 text-sm text-gray-500">
                {new Date(c.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {cases.length === 0 && (
        <p className="p-6 text-center text-sm text-gray-500">No cases found</p>
      )}
    </div>
  );
}
