import { RoleSwitcher } from "./RoleSwitcher";
import { NotificationBell } from "../notifications/NotificationBell";

export function TopBar() {
  return (
    <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div className="text-sm text-gray-500">Role Switcher:</div>
      <div className="flex items-center gap-4">
        <RoleSwitcher />
        <NotificationBell />
      </div>
    </header>
  );
}
