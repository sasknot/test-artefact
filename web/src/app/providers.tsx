"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient } from "@trpc/client";
import { useState } from "react";
import type { AppRouter } from "api";
import { createTRPCContext } from "@trpc/tanstack-react-query";
import { createApiLink } from "@/lib/trpc-link";

export const {
  TRPCProvider,
  useTRPC,
  useTRPCClient
} = createTRPCContext<AppRouter>();

export function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    createTRPCClient<AppRouter>({
      links: [createApiLink()],
    }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
