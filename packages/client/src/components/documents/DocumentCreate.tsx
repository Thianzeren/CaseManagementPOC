import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";

interface Props {
  caseId: string;
  onClose: () => void;
}

export function DocumentCreate({ caseId, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: () =>
      api("/documents/generate", {
        method: "POST",
        body: JSON.stringify({
          caseId, title,
          fileName: `${title.toLowerCase().replace(/\s+/g, "-")}.html`,
          content,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case", caseId] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-semibold">Create Document</h2>
        <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Document Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              required className="mt-1 block w-full rounded-md border px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Content (HTML)</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)}
              rows={8} required
              className="mt-1 block w-full rounded-md border px-3 py-2 text-sm font-mono"
              placeholder="<h1>Document Title</h1><p>Content here...</p>" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-md border px-4 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={create.isPending}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white">Generate</button>
          </div>
        </form>
      </div>
    </div>
  );
}
