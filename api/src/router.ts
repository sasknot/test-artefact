import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { TaskSchema, type TasksPayload } from "./schemas/tasks.js";
import { router, publicProcedure } from "./lib/trpc.js";

let tasks: TasksPayload[] = [];

export const appRouter = router({
  hello: publicProcedure
    .input(z.object({ name: z.string().min(1) }))
    .query(({ input }) => ({ message: `Hello, ${input.name}!` })),
  tasksBrowse: publicProcedure
    .query(() => {
      return [...tasks];
    }),
  tasksRead: publicProcedure
    .input(z.object({ id: z.uuid() }))
    .query(({ input }) => {
      const task = tasks.find((item) => item.id === input.id);

      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
      }

      return task;
    }),
  tasksEdit: publicProcedure
    .input(TaskSchema)
    .mutation(({ input }) => {
      const taskIndex = tasks.findIndex((task) => task.id === input.id);

      if (taskIndex === -1) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
      }

      tasks = tasks.map((task, index) => index === taskIndex ? input : task);
      return input;
    }),
  tasksAdd: publicProcedure
    .input(TaskSchema)
    .mutation(({ input }) => {
      if (tasks.some((task) => task.id === input.id)) {
        throw new TRPCError({ code: "CONFLICT", message: "Task already exists" });
      }

      tasks = [...tasks, input];
      return input;
    }),
  tasksDestroy: publicProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(({ input }) => {
      const task = tasks.find((item) => item.id === input.id);

      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
      }

      tasks = tasks.filter((item) => item.id !== input.id);
      return task;
    }),
});

export type AppRouter = typeof appRouter;
