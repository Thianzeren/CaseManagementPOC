import { CaseDocument, Voucher } from "../../types";
import { StatusBadge } from "../shared/StatusBadge";

interface Props {
  documents: CaseDocument[];
  vouchers: Voucher[];
}

export function CaseDocSection({ documents, vouchers }: Props) {
  return (
    <div className="space-y-4">
      {vouchers.length > 0 && (
        <div className="rounded-lg border bg-white shadow-sm">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold text-gray-900">Vouchers</h2>
          </div>
          <div className="divide-y">
            {vouchers.map((v) => (
              <div key={v.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{v.voucherNumber}</p>
                  <p className="text-xs text-gray-500">{v.description} — ${v.amount.toFixed(2)} to {v.payeeName}</p>
                </div>
                <StatusBadge status={v.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {documents.length > 0 && (
        <div className="rounded-lg border bg-white shadow-sm">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold text-gray-900">Documents</h2>
          </div>
          <div className="divide-y">
            {documents.map((d) => (
              <div key={d.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{d.title}</p>
                  <p className="text-xs text-gray-500">{d.fileName}</p>
                  {d.signatures.length > 0 && (
                    <p className="text-xs text-green-600">
                      Signed by: {d.signatures.map((s) => s.signedBy.name).join(", ")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {d.isGenerated && (
                    <span className="text-xs text-blue-600">Generated</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
