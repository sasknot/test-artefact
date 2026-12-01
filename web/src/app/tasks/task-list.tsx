"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AppRouter } from "api";
import type { inferRouterOutputs } from "@trpc/server";
import { ArrowUpRight, CirclePlus, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useTRPC } from "../providers";
import { toast } from "sonner";

const { Root, Trigger, Portal, Overlay, Content, Title, Description, Cancel, Action } = AlertDialog;
type Task = inferRouterOutputs<AppRouter>["tasksBrowse"][number];

export function TaskList({ initialTasks }: Readonly<{ initialTasks: Task[] }>) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const queryOptions = trpc.tasksBrowse.queryOptions();
  const { data: tasks = initialTasks, isFetching } = useQuery({
    ...queryOptions,
    initialData: initialTasks,
  });
  const destroyTask = useMutation(trpc.tasksDestroy.mutationOptions());

  async function handleDestroy(task: Task) {
    try {
      await destroyTask.mutateAsync({ id: task.id });
      await queryClient.invalidateQueries({ queryKey: trpc.tasksBrowse.queryKey() });
      toast.success(`“${task.title}” deleted`);
    } catch {
      toast.error("Could not delete this task");
    }
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 sm:px-8">
      <header className="flex h-20 items-center justify-between border-b border-stone-300">
        <Link href="/tasks" className="flex items-center gap-3 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center bg-emerald-800 font-serif text-lg italic text-white">T</span>
          taskroom
        </Link>
        <span className="font-mono text-[10px] uppercase tracking-widest text-stone-500">In-memory workspace</span>
      </header>

      <section className="pt-12 sm:pt-16">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-800">Your work</p>
            <h1 className="font-serif text-5xl font-normal tracking-tight text-stone-900 sm:text-6xl">Tasks</h1>
            <p className="mt-3 text-sm text-stone-600">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}{isFetching ? " · syncing" : ""}</p>
          </div>
          <Link href="/tasks/new" className="inline-flex h-11 items-center justify-center gap-2 bg-emerald-800 px-4 text-sm font-medium text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
            <CirclePlus className="size-4" aria-hidden="true" />
            New task
          </Link>
        </div>

        <div className="mt-9 border-t border-stone-900">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-stone-300 py-3 font-mono text-[10px] uppercase tracking-widest text-stone-500 sm:grid-cols-[minmax(0,1fr)_150px_112px]">
            <span>Task</span><span className="hidden sm:block">Created</span><span className="text-right">Actions</span>
          </div>
          {tasks.length === 0 ? (
            <div className="border-b border-stone-300 py-16 text-center">
              <p className="font-serif text-2xl text-stone-800">Nothing on the list yet.</p>
              <p className="mt-2 text-sm text-stone-500">Create a task to give the day a first line.</p>
            </div>
          ) : (
            <ul>
              {tasks.map((task) => (
                <li key={task.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-stone-300 py-5 sm:grid-cols-[minmax(0,1fr)_150px_112px]">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-stone-900">{task.title}</p>
                    {task.description ? <p className="mt-1 line-clamp-2 text-sm text-stone-600">{task.description}</p> : null}
                  </div>
                  <time className="hidden text-xs text-stone-500 sm:block" dateTime={task.createdAt.toISOString()}>
                    {task.createdAt.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </time>
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/tasks/${task.id}/edit`} aria-label={`Edit ${task.title}`} title="Edit task" className="grid size-9 place-items-center text-stone-600 transition hover:bg-stone-200 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-emerald-800">
                      <Pencil className="size-4" />
                    </Link>
                    <Root>
                      <Trigger aria-label={`Delete ${task.title}`} title="Delete task" className="grid size-9 place-items-center text-stone-600 transition hover:bg-red-100 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-red-700">
                        <Trash2 className="size-4" />
                      </Trigger>
                      <Portal>
                        <Overlay className="fixed inset-0 z-40 bg-stone-950/45 data-[state=open]:animate-in data-[state=closed]:animate-out" />
                        <Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 border border-stone-300 bg-[#f7f6f0] p-6 shadow-xl focus:outline-none">
                          <Title className="font-serif text-2xl text-stone-900">Delete this task?</Title>
                          <Description className="mt-2 text-sm leading-6 text-stone-600">“{task.title}” will be removed from the current in-memory list.</Description>
                          <div className="mt-7 flex justify-end gap-3">
                            <Cancel className="h-10 border border-stone-300 px-4 text-sm font-medium text-stone-700 hover:bg-stone-100">Cancel</Cancel>
                            <Action onClick={() => void handleDestroy(task)} disabled={destroyTask.isPending} className="inline-flex h-10 items-center gap-2 bg-red-800 px-4 text-sm font-medium text-white hover:bg-red-900 disabled:opacity-50">
                              Delete <ArrowUpRight className="size-4" />
                            </Action>
                          </div>
                        </Content>
                      </Portal>
                    </Root>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
