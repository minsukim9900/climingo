import type { AxiosRequestConfig } from "axios";

import { axiosInstance } from "./axios-instance";
import type { BackendResponse } from "./backend-contract";

export type HttpClient = {
  get: <TData>(url: string, config?: AxiosRequestConfig) => Promise<TData>;

  post: <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => Promise<TData>;

  put: <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => Promise<TData>;

  patch: <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => Promise<TData>;

  delete: <TData>(url: string, config?: AxiosRequestConfig) => Promise<TData>;
};

async function unwrapBackendResponse<TData>(
  request: Promise<{ data: BackendResponse<TData> }>,
): Promise<TData> {
  const response = await request;

  return response.data.data as TData;
}

const realHttp: HttpClient = {
  get: <TData>(url: string, config?: AxiosRequestConfig) =>
    unwrapBackendResponse<TData>(axiosInstance.get(url, config)),

  post: <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => unwrapBackendResponse<TData>(axiosInstance.post(url, body, config)),

  put: <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => unwrapBackendResponse<TData>(axiosInstance.put(url, body, config)),

  patch: <TData, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => unwrapBackendResponse<TData>(axiosInstance.patch(url, body, config)),

  delete: <TData>(url: string, config?: AxiosRequestConfig) =>
    unwrapBackendResponse<TData>(axiosInstance.delete(url, config)),
};

export const http: HttpClient = realHttp;
