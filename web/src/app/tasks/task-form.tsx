"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AppRouter } from "api";
import { inferRouterOutputs } from "@trpc/server";
import { ArrowLeft, LoaderCircle, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { useTRPC } from "../providers";
import { toast } from "sonner";

type Task = inferRouterOutputs<AppRouter>["tasksBrowse"][number];

type TaskFormProps = Readonly<{
  mode: "create" | "edit";
  task?: Task;
}>;

const TaskFieldsSchema = z.object({
  title: z.string().trim().min(2, "Use at least 2 characters.").max(100, "Keep the title under 100 characters."),
  description: z.string().trim().max(200, "Keep the description under 200 characters."),
});

export function TaskForm({ mode, task }: TaskFormProps) {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const addTask = useMutation(trpc.tasksAdd.mutationOptions());
  const editTask = useMutation(trpc.tasksEdit.mutationOptions());
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const isPending = addTask.isPending || editTask.isPending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = TaskFieldsSchema.safeParse({ title, description });

    if (!result.success) {
      const nextErrors: typeof errors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field === "title" || field === "description") nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      toast.error("Check the highlighted fields");
      return;
    }

    setErrors({});
    const payload = {
      id: task?.id ?? crypto.randomUUID(),
      title: result.data.title,
      description: result.data.description || undefined,
      createdAt: task?.createdAt ?? new Date(),
    };

    try {
      if (mode === "create") {
        await addTask.mutateAsync(payload);
        toast.success("Task created");
      } else {
        await editTask.mutateAsync(payload);
        toast.success("Task updated");
      }
      await queryClient.invalidateQueries({ queryKey: trpc.tasksBrowse.queryKey() });
      router.push("/tasks");
      router.refresh();
    } catch {
      toast.error(mode === "create" ? "Could not create task" : "Could not update task");
    }
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-5 pb-16 sm:px-8">
      <header className="flex h-20 items-center justify-between border-b border-stone-300">
        <Link href="/tasks" className="flex items-center gap-3 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center bg-emerald-800 font-serif text-lg italic text-white">T</span>
          taskroom
        </Link>
        <span className="font-mono text-[10px] uppercase tracking-widest text-stone-500">{mode === "create" ? "New entry" : "Edit entry"}</span>
      </header>

      <section className="pt-12 sm:pt-16">
        <Link href="/tasks" className="mb-8 inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-950">
          <ArrowLeft className="size-4" /> Back to tasks
        </Link>
        <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-800">Task details</p>
        <h1 className="font-serif text-5xl font-normal tracking-tight text-stone-900">{mode === "create" ? "Make a task." : "Shape the task."}</h1>
        <p className="mt-3 max-w-lg text-sm leading-6 text-stone-600">{mode === "create" ? "Give the next piece of work a clear name." : "Update the details and keep the original creation date."}</p>

        <form onSubmit={handleSubmit} noValidate className="mt-10 space-y-7 border-t border-stone-900 pt-7">
          <div>
            <label htmlFor="title" className="mb-2 block text-sm font-medium text-stone-900">Title <span className="text-red-700">*</span></label>
            <input id="title" name="title" required minLength={2} maxLength={100} value={title} onChange={(event) => { setTitle(event.target.value); setErrors((current) => ({ ...current, title: undefined })); }} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "title-error" : "title-help"} className="h-12 w-full border border-stone-300 bg-white/70 px-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/15 aria-[invalid=true]:border-red-700" placeholder="e.g. Prepare project brief" />
            {errors.title ? <p id="title-error" className="mt-2 text-xs text-red-800">{errors.title}</p> : <p id="title-help" className="mt-2 text-xs text-stone-500">Between 2 and 100 characters.</p>}
          </div>

          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-medium text-stone-900">Description <span className="font-normal text-stone-500">(optional)</span></label>
            <textarea id="description" name="description" maxLength={200} rows={5} value={description} onChange={(event) => { setDescription(event.target.value); setErrors((current) => ({ ...current, description: undefined })); }} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "description-error" : "description-help"} className="w-full resize-y border border-stone-300 bg-white/70 px-3 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/15 aria-[invalid=true]:border-red-700" placeholder="Add context or a useful next step" />
            {errors.description ? <p id="description-error" className="mt-2 text-xs text-red-800">{errors.description}</p> : <p id="description-help" className="mt-2 text-xs text-stone-500">Up to 200 characters. {description.length}/200</p>}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-stone-300 pt-6 sm:flex-row sm:justify-end">
            <Link href="/tasks" className="inline-flex h-11 items-center justify-center border border-stone-300 px-5 text-sm font-medium text-stone-700 hover:bg-stone-100">Cancel</Link>
            <button type="submit" disabled={isPending} className="inline-flex h-11 items-center justify-center gap-2 bg-emerald-800 px-5 text-sm font-medium text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-wait disabled:opacity-60">
              {isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
              {mode === "create" ? "Create task" : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
