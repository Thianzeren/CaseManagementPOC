import { useRef, useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";

interface Props {
  caseId: string;
  documentId: string;
  onClose: () => void;
}

export function SignaturePad({ caseId, documentId, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
  }, []);

  function startDraw(e: React.MouseEvent<HTMLCanvasElement>) {
    setIsDrawing(true);
    const ctx = canvasRef.current?.getContext("2d");
    ctx?.beginPath();
    ctx?.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
  }

  function draw(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    ctx?.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx?.stroke();
  }

  function endDraw() { setIsDrawing(false); }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  const sign = useMutation({
    mutationFn: () => {
      const signatureData = canvasRef.current?.toDataURL("image/png") || "";
      return api("/signatures", {
        method: "POST",
        body: JSON.stringify({ caseId, documentId, signatureData }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case", caseId] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="rounded-lg bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-semibold">Sign Document</h2>
        <canvas
          ref={canvasRef} width={400} height={200}
          onMouseDown={startDraw} onMouseMove={draw}
          onMouseUp={endDraw} onMouseLeave={endDraw}
          className="cursor-crosshair rounded border border-gray-300 bg-gray-50"
        />
        <div className="mt-4 flex justify-between">
          <button onClick={clear} className="text-sm text-gray-500 hover:text-gray-700">Clear</button>
          <div className="flex gap-3">
            <button onClick={onClose} className="rounded-md border px-4 py-2 text-sm">Cancel</button>
            <button onClick={() => sign.mutate()} disabled={sign.isPending}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white">Apply Signature</button>
          </div>
        </div>
      </div>
    </div>
  );
}
