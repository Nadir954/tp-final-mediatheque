import { z } from "zod";

const apiUrl = import.meta.env.VITE_API_URL ?? "/api";
const errorSchema = z.object({ error: z.string() });

export class HttpError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, code?: string) {
    super(`Erreur du serveur (${status}).`);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

export async function http<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(new URL(`${apiUrl}${path}`, window.location.origin), { ...init, headers });
  const text = await response.text();
  let body: unknown;

  if (text) {
    try {
      body = JSON.parse(text);
    } catch (error) {
      if (!response.ok) throw new HttpError(response.status);
      console.error("Corps JSON invalide", error);
      throw new Error("Réponse inattendue du serveur");
    }
  }

  if (!response.ok) {
    const result = errorSchema.safeParse(body);
    throw new HttpError(response.status, result.data?.error);
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    console.error(z.prettifyError(result.error));
    throw new Error("Réponse inattendue du serveur");
  }
  return result.data;
}

