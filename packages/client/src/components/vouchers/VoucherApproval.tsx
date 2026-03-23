import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Voucher } from "../../types";
import { StatusBadge } from "../shared/StatusBadge";
import { api } from "../../api/client";
import { useUserStore } from "../../hooks/useCurrentUser";

interface Props {
  vouchers: Voucher[];
  caseId: string;
}

export function VoucherApproval({ vouchers, caseId }: Props) {
  const { user } = useUserStore();
  const queryClient = useQueryClient();

  const approve = useMutation({
    mutationFn: (id: string) => api(`/vouchers/${id}/approve`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["case", caseId] }),
  });

  const reject = useMutation({
    mutationFn: (id: string) => api(`/vouchers/${id}/reject`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["case", caseId] }),
  });

  const submit = useMutation({
    mutationFn: (id: string) => api(`/vouchers/${id}/submit`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["case", caseId] }),
  });

  const sendToFinance = useMutation({
    mutationFn: (id: string) => api(`/vouchers/${id}/send-to-finance`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["case", caseId] }),
  });

  return (
    <div className="rounded-lg border bg-white shadow-sm">
      <div className="border-b px-4 py-3">
        <h2 className="font-semibold text-gray-900">Vouchers</h2>
      </div>
      <div className="divide-y">
        {vouchers.map((v) => (
          <div key={v.id} className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">{v.voucherNumber}</p>
                <p className="text-xs text-gray-500">{v.description} — ${v.amount.toFixed(2)} to {v.payeeName}</p>
              </div>
              <StatusBadge status={v.status} />
            </div>
            <div className="mt-2 flex gap-2">
              {v.status === "DRAFT" && user?.role === "CASE_OFFICER" && (
                <button onClick={() => submit.mutate(v.id)}
                  className="rounded bg-blue-600 px-2 py-1 text-xs text-white">Submit for Approval</button>
              )}
              {v.status === "PENDING_APPROVAL" && user?.role === "SUPERVISOR" && (
                <>
                  <button onClick={() => approve.mutate(v.id)}
                    className="rounded bg-green-600 px-2 py-1 text-xs text-white">Approve</button>
                  <button onClick={() => reject.mutate(v.id)}
                    className="rounded bg-red-600 px-2 py-1 text-xs text-white">Reject</button>
                </>
              )}
              {v.status === "APPROVED" && user?.role === "CASE_OFFICER" && (
                <button onClick={() => sendToFinance.mutate(v.id)}
                  className="rounded bg-purple-600 px-2 py-1 text-xs text-white">Send to Finance</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
