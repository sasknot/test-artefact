import { z } from "zod";

export const TaskSchema = z.object({
  id: z.uuid(),
  title: z.string().min(2).max(100),
  description: z.string().max(200).optional(),
  createdAt: z.date(),
})

export type TasksPayload = z.input<typeof TaskSchema>