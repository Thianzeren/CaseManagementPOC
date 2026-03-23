const STATUS_COLORS: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700",
  PENDING: "bg-gray-100 text-gray-700",
  PENDING_APPROVAL: "bg-orange-100 text-orange-700",
  APPROVED: "bg-green-100 text-green-700",
  COMPLETED: "bg-green-100 text-green-700",
  CLOSED: "bg-gray-100 text-gray-600",
  REJECTED: "bg-red-100 text-red-700",
  BLOCKED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-500",
  DRAFT: "bg-gray-100 text-gray-600",
  SENT_TO_FINANCE: "bg-purple-100 text-purple-700",
  SKIPPED: "bg-gray-100 text-gray-400",
  IN_APP: "bg-blue-100 text-blue-700",
  EXTERNAL_SYSTEM: "bg-orange-100 text-orange-700",
  MANUAL: "bg-amber-100 text-amber-700",
};

export function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] || "bg-gray-100 text-gray-700";
  const label = status.replace(/_/g, " ");
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}
