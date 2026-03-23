import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Notification } from "../../types";

interface Props {
  notifications: Notification[];
  onClose: () => void;
}

export function NotificationPanel({ notifications, onClose }: Props) {
  const queryClient = useQueryClient();

  async function markAllRead() {
    await api("/notifications/read-all", { method: "POST" });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  return (
    <div className="absolute right-0 top-12 z-50 w-80 rounded-lg border border-gray-200 bg-white shadow-lg">
      <div className="flex items-center justify-between border-b p-3">
        <h3 className="text-sm font-semibold">Notifications</h3>
        <button onClick={markAllRead} className="text-xs text-blue-600 hover:underline">
          Mark all read
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="p-4 text-center text-sm text-gray-500">No new notifications</p>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className="border-b border-gray-100 p-3 last:border-0">
              <p className="text-sm font-medium text-gray-900">{n.title}</p>
              <p className="text-xs text-gray-600">{n.message}</p>
              <p className="mt-1 text-xs text-gray-400">
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
      <div className="border-t p-2">
        <button onClick={onClose} className="w-full text-center text-xs text-gray-500 hover:text-gray-700">
          Close
        </button>
      </div>
    </div>
  );
}
