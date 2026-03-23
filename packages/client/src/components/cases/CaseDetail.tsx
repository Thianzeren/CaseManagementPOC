import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CaseDetail as CaseDetailType } from "../../types";
import { StageTracker } from "./StageTracker";
import { CaseTaskSection } from "./CaseTaskSection";
import { StatusBadge } from "../shared/StatusBadge";
import { api } from "../../api/client";
import { VoucherForm } from "../vouchers/VoucherForm";
import { VoucherApproval } from "../vouchers/VoucherApproval";
import { SignaturePad } from "../signatures/SignaturePad";
import { DocumentCreate } from "../documents/DocumentCreate";

interface Props {
  caseData: CaseDetailType;
}

export function CaseDetail({ caseData }: Props) {
  const queryClient = useQueryClient();

  const [showVoucherForm, setShowVoucherForm] = useState<{ taskId: string } | null>(null);
  const [showDocCreate, setShowDocCreate] = useState(false);
  const [showSignPad, setShowSignPad] = useState<{ documentId: string } | null>(null);

  const advanceStage = useMutation({
    mutationFn: (stageNumber: number) =>
      api(`/cases/${caseData.id}/advance-stage`, {
        method: "POST",
        body: JSON.stringify({ stageNumber }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case", caseData.id] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const tasksByStage = caseData.stages.map((stage) => ({
    stage,
    tasks: caseData.tasks.filter((t) => t.stageId === stage.id),
  }));

  function canAdvance(stageNumber: number): boolean {
    const entry = tasksByStage.find((s) => s.stage.stageNumber === stageNumber);
    if (!entry || entry.stage.status !== "IN_PROGRESS") return false;
    return entry.tasks.length > 0 && entry.tasks.every((t) => t.status === "COMPLETED");
  }

  // Find voucher-related tasks across all in-progress stages
  const voucherTasks = caseData.tasks.filter(
    (t) => t.title.toLowerCase().includes("voucher") && t.status !== "COMPLETED"
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{caseData.caseNumber}</h1>
          <StatusBadge status={caseData.status} />
        </div>
        <p className="mt-1 text-lg text-gray-700">{caseData.title}</p>
        {caseData.description && (
          <p className="mt-1 text-sm text-gray-500">{caseData.description}</p>
        )}
        <p className="mt-2 text-xs text-gray-400">
          Created by {caseData.createdBy.name} on{" "}
          {new Date(caseData.createdAt).toLocaleDateString()}
        </p>
      </div>

      <StageTracker stages={caseData.stages} />

      {tasksByStage
        .filter((s) => s.stage.status === "IN_PROGRESS")
        .map(({ stage, tasks }) => (
          <div key={stage.id} className="space-y-2">
            <CaseTaskSection
              caseId={caseData.id}
              stage={stage}
              tasks={tasks}
              onAdvance={(n) => advanceStage.mutate(n)}
              canAdvance={canAdvance(stage.stageNumber)}
            />
            {/* Voucher action buttons for voucher-related tasks in this stage */}
            {tasks
              .filter((t) => t.title.toLowerCase().includes("voucher") && t.status !== "COMPLETED")
              .map((t) => (
                <div key={t.id} className="flex justify-end">
                  <button
                    onClick={() => setShowVoucherForm({ taskId: t.id })}
                    className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700"
                  >
                    Create Voucher for "{t.title}"
                  </button>
                </div>
              ))}
          </div>
        ))}

      {/* Vouchers section */}
      {caseData.vouchers.length > 0 && (
        <VoucherApproval vouchers={caseData.vouchers} caseId={caseData.id} />
      )}

      {/* Documents section */}
      <div className="rounded-lg border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="font-semibold text-gray-900">Documents</h2>
          <button
            onClick={() => setShowDocCreate(true)}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            Create Document
          </button>
        </div>
        <div className="divide-y">
          {caseData.documents.length === 0 && (
            <p className="p-4 text-center text-sm text-gray-500">No documents yet</p>
          )}
          {caseData.documents.map((d) => (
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
                <button
                  onClick={() => setShowSignPad({ documentId: d.id })}
                  className="rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
                >
                  Sign
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      {showVoucherForm && (
        <VoucherForm
          caseId={caseData.id}
          taskId={showVoucherForm.taskId}
          onClose={() => setShowVoucherForm(null)}
        />
      )}
      {showDocCreate && (
        <DocumentCreate
          caseId={caseData.id}
          onClose={() => setShowDocCreate(false)}
        />
      )}
      {showSignPad && (
        <SignaturePad
          caseId={caseData.id}
          documentId={showSignPad.documentId}
          onClose={() => setShowSignPad(null)}
        />
      )}
    </div>
  );
}
