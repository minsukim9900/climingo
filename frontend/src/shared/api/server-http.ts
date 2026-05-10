import "server-only";

import type { AxiosRequestConfig } from "axios";
import { cookies } from "next/headers";

import { http } from "./http";
import type { HttpClient } from "./http";

async function withServerCookie(
  config?: AxiosRequestConfig,
): Promise<AxiosRequestConfig> {
  const cookieStore = await cookies();

  return {
    ...config,
    headers: {
      ...config?.headers,
      Cookie: cookieStore.toString(),
    },
  };
}

export const serverHttp: HttpClient = {
  get: async <TData>(url: string, config?: AxiosRequestConfig) =>
    http.get<TData>(url, await withServerCookie(config)),

  post: async <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => http.post<TData, TBody>(url, body, await withServerCookie(config)),

  put: async <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => http.put<TData, TBody>(url, body, await withServerCookie(config)),

  patch: async <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => http.patch<TData, TBody>(url, body, await withServerCookie(config)),

  delete: async <TData>(url: string, config?: AxiosRequestConfig) =>
    http.delete<TData>(url, await withServerCookie(config)),
};
