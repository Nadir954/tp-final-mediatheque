import { lazy, Suspense } from "react";
import type { QueryClient } from "@tanstack/react-query";
import { createBrowserRouter, data, Navigate } from "react-router";
import type { RouteObject } from "react-router";
import { LoginPage, RequireAuth } from "@/features/auth";
import { BookPage, CatalogPage, bookLoader, loadAdminPage } from "@/features/books";
import { LoansPage } from "@/features/loans";
import { Spinner } from "@/shared/ui/Spinner";
import { RootLayout } from "./RootLayout";
import { RouteError } from "./RouteError";

const AdminPage = lazy(loadAdminPage);

export function createRoutes(queryClient: QueryClient): RouteObject[] {
  return [{
    path: "/", element: <RootLayout />, errorElement: <RouteError />, hydrateFallbackElement: <Spinner />,
    children: [{
      errorElement: <RouteError />,
      children: [
        { index: true, element: <Navigate to="/catalogue" replace /> },
        { path: "catalogue", element: <CatalogPage /> },
        { path: "catalogue/:bookId", loader: bookLoader(queryClient), element: <BookPage /> },
        { path: "login", element: <LoginPage /> },
        { element: <RequireAuth />, children: [{ path: "emprunts", element: <LoansPage /> }] },
        { element: <RequireAuth role="admin" />, children: [{
          path: "admin", element: <Suspense fallback={<Spinner />}><AdminPage /></Suspense>,
        }] },
        { path: "*", element: null, loader: () => { throw data("Cette adresse ne mène nulle part.", { status: 404 }); } },
      ],
    }],
  }];
}

export function createAppRouter(queryClient: QueryClient) {
  return createBrowserRouter(createRoutes(queryClient));
}

