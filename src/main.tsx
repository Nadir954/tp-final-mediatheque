import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { createQueryClient } from "./app/query-client";
import { createAppRouter } from "./app/router";
import "./index.css";

const element = document.getElementById("root");
if (!element) throw new Error("Élément racine #root introuvable.");
const queryClient = createQueryClient();
const router = createAppRouter(queryClient);
createRoot(element).render(<StrictMode><App queryClient={queryClient} router={router} /></StrictMode>);

