import { NavLink } from "react-router-dom";
import { useUserStore } from "../../hooks/useCurrentUser";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard" },
  { to: "/cases", label: "Cases" },
  { to: "/tasks", label: "My Tasks" },
  { to: "/audit", label: "Audit Log" },
];

export function Sidebar() {
  const { user } = useUserStore();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-gray-200 bg-white">
      <div className="border-b border-gray-200 p-4">
        <h1 className="text-lg font-bold text-gray-900">Case Management</h1>
        <p className="text-xs text-gray-500">Proof of Concept</p>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      {user && (
        <div className="border-t border-gray-200 p-4">
          <p className="text-sm font-medium text-gray-900">{user.name}</p>
          <p className="text-xs text-gray-500">{user.role.replace(/_/g, " ")}</p>
        </div>
      )}
    </aside>
  );
}
