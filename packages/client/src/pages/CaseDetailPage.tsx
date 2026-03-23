import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { CaseDetail as CaseDetailType } from "../types";
import { CaseDetail } from "../components/cases/CaseDetail";

export function CaseDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: caseData, isLoading } = useQuery({
    queryKey: ["case", id],
    queryFn: () => api<CaseDetailType>(`/cases/${id}`),
    refetchInterval: 5000,
  });

  if (isLoading) return <p className="text-gray-500">Loading case...</p>;
  if (!caseData) return <p className="text-red-500">Case not found</p>;

  return (
    <div className="space-y-4">
      <Link to="/cases" className="text-sm text-blue-600 hover:underline">
        &larr; Back to Cases
      </Link>
      <CaseDetail caseData={caseData} />
    </div>
  );
}
