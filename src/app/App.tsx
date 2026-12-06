import { QueryClientProvider } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router";
import { flushSync } from "react-dom";

function flushRouterUpdate(update: () => unknown): undefined {
  flushSync(update);
  return undefined;
}

export function App({ queryClient, router }: {
  queryClient: QueryClient;
  router: ReturnType<typeof createBrowserRouter>;
}) {
  return <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} flushSync={flushRouterUpdate} />
    {import.meta.env.DEV && import.meta.env.MODE !== "test" && <ReactQueryDevtools buttonPosition="bottom-left" />}
  </QueryClientProvider>;
}

