import { QueryClient } from "@tanstack/react-query";
import { HttpError } from "@/shared/lib/http";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: {
      staleTime: 10_000,
      retry: (count, error) => count < 1 && (!(error instanceof HttpError) || error.status >= 500),
    } },
  });
}

