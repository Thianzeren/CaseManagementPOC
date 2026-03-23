import { useUserStore } from "../../hooks/useCurrentUser";
import { ROLE_LABELS } from "../../types";

export function RoleSwitcher() {
  const { user, users, switchUser } = useUserStore();

  return (
    <select
      value={user?.id || ""}
      onChange={(e) => switchUser(e.target.value)}
      className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {users.map((u) => (
        <option key={u.id} value={u.id}>
          {u.name} — {ROLE_LABELS[u.role]}
        </option>
      ))}
    </select>
  );
}
