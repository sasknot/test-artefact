import { createTRPCClient, loggerLink } from "@trpc/client";
import type { AppRouter } from "api";
import { createApiLink } from "./trpc-link";

export const serverTrpc = createTRPCClient<AppRouter>({
  links: [
    loggerLink(),
    createApiLink(),
  ],
});
