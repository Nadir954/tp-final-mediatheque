import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter } from "react-router";
import { App } from "@/app/App";
import { createRoutes } from "@/app/router";
import { useAuthStore } from "@/features/auth";
import type { User } from "@/features/auth";

export function renderApp(url: string, options: { user?: User } = {}) {
  if (options.user) useAuthStore.getState().login(options.user);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(createRoutes(queryClient), { initialEntries: [url] });
  const user = userEvent.setup();
  render(<App queryClient={queryClient} router={router} />);
  return { router, queryClient, user };
}

