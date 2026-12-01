import { serverTrpc } from "@/lib/trpc-server";
import { TaskList } from "./task-list";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const tasks = await serverTrpc.tasksBrowse.query();

  return <TaskList initialTasks={tasks} />;
}
