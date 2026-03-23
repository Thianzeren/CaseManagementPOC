import { Task } from "../../types";
import { TaskCard } from "./TaskCard";

export function TaskList({ tasks }: { tasks: Task[] }) {
  if (tasks.length === 0) {
    return <p className="py-8 text-center text-sm text-gray-500">No tasks found</p>;
  }
  return (
    <div className="space-y-3">
      {tasks.map((t) => <TaskCard key={t.id} task={t} />)}
    </div>
  );
}
