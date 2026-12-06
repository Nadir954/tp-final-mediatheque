import type { QueryClient } from "@tanstack/react-query";
import { data } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { HttpError } from "@/shared/api/http";
import { bookQueries } from "../api/queries";

export function bookLoader(queryClient: QueryClient) {
  return async ({ params }: LoaderFunctionArgs) => {
    if (!params.bookId) throw data("Ce livre n'existe pas.", { status: 404 });

    try {
      await queryClient.ensureQueryData(bookQueries.detail(params.bookId));
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) throw data("Ce livre n'existe pas.", { status: 404 });
      throw error;
    }
    return null;
  };
}

