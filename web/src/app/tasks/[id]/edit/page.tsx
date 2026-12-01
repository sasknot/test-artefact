import { serverTrpc } from "@/lib/trpc-server";
import { notFound } from "next/navigation";
import { TaskForm } from "../../task-form";

export const dynamic = "force-dynamic";

export default async function EditTaskPage({ params }: PageProps<"/tasks/[id]/edit">) {
  const { id } = await params;

  try {
    const task = await serverTrpc.tasksRead.query({ id });
    return <TaskForm mode="edit" task={task} />;
  } catch {
    notFound();
  }
}
