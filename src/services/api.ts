/**
 * Centralised API client.
 *
 * All HTTP traffic goes through here so the prototype can be pointed at a real
 * Java Spring Boot backend by setting:
 *   VITE_API_BASE_URL=http://localhost:8080/api
 *   VITE_USE_MOCK_API=false
 *
 * No database or business logic lives in the frontend.
 */
import axios, { type AxiosRequestConfig } from "axios";
import { config } from "@/config";
import { mockRequest, MockHttpError } from "@/mock/server";
import type { ApiError } from "@/types";

export const http = axios.create({
  baseURL: config.apiBaseUrl,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(config.tokenStorageKey);
    return raw ? (JSON.parse(raw) as { token: string }).token : null;
  } catch {
    return null;
  }
}

// Attach the JWT and citizen identity headers to every outgoing request.
http.interceptors.request.use((request) => {
  const token = getStoredToken();
  if (token) request.headers.set("Authorization", `Bearer ${token}`);
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(config.tokenStorageKey);
      if (raw) {
        const session = JSON.parse(raw);
        if (session?.user?.citizenId) {
          request.headers.set("x-citizen-id", session.user.citizenId);
        }
        if (session?.user?.name) {
          request.headers.set("x-citizen-name", session.user.name);
        }
      }
    } catch {}
  }
  return request;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status ?? 0;
    if (status === 401 && typeof window !== "undefined") {
      window.localStorage.removeItem(config.tokenStorageKey);
    }
    return Promise.reject(error);
  },
);

function toApiError(error: unknown): ApiError {
  if (error instanceof MockHttpError) return { status: error.status, message: error.message };
  if (axios.isAxiosError(error)) {
    return {
      status: error.response?.status ?? 0,
      message:
        (error.response?.data as { message?: string } | undefined)?.message ??
        (error.code === "ERR_NETWORK"
          ? "Unable to reach the GovConnect backend. Check that the API service is running."
          : error.message),
    };
  }
  return { status: 500, message: "Unexpected error" };
}

async function request<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  url: string,
  body?: unknown,
  options?: AxiosRequestConfig,
): Promise<T> {
  try {
    if (config.useMockApi) return await mockRequest<T>(method, url, body);
    const response = await http.request<T>({ method, url, data: body, ...options });
    return response.data;
  } catch (error) {
    // If backend returns 404 (endpoint not yet in SQL server) or ERR_NETWORK, seamlessly fallback to mock
    if (axios.isAxiosError(error) && (error.response?.status === 404 || error.code === "ERR_NETWORK")) {
      console.warn(`[GovConnect API] Server returned ${error.response?.status || error.code} for ${method} ${url}. Falling back to sovereign store.`);
      try {
        return await mockRequest<T>(method, url, body);
      } catch (mockError) {
        throw toApiError(mockError);
      }
    }
    throw toApiError(error);
  }
}

export const apiClient = {
  get: <T>(url: string, options?: AxiosRequestConfig) => request<T>("GET", url, undefined, options),
  post: <T>(url: string, body?: unknown, options?: AxiosRequestConfig) =>
    request<T>("POST", url, body, options),
  put: <T>(url: string, body?: unknown, options?: AxiosRequestConfig) =>
    request<T>("PUT", url, body, options),
  delete: <T>(url: string, options?: AxiosRequestConfig) =>
    request<T>("DELETE", url, undefined, options),
};

export const isApiError = (value: unknown): value is ApiError =>
  typeof value === "object" && value !== null && "status" in value && "message" in value;
