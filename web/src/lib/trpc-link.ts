import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";

export function createApiLink() {
  return httpBatchLink({
    url: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/trpc`,
    transformer: superjson,
  });
}
