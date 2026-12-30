import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

export const api = axios.create({
  baseURL: `${API_ORIGIN}/api/v1`,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

function flushQueue(token: string | null) {
  refreshQueue.forEach((cb) => cb(token));
  refreshQueue = [];
}

function clearAuthClientState() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
  document.cookie = "role=; path=/; max-age=0; SameSite=Lax";
}

api.interceptors.response.use(
  (res) => res.data,
  async (err: AxiosError<{ message?: string }>) => {
    const originalConfig = err.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;
    const url = originalConfig?.url ?? "";
    const isAuthEndpoint =
      url.includes("/auth/login") || url.includes("/auth/refresh");

    if (
      err.response?.status === 401 &&
      typeof window !== "undefined" &&
      originalConfig &&
      !originalConfig._retry &&
      !isAuthEndpoint
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push((newToken) => {
            if (!newToken) {
              reject(new Error(err.response?.data?.message ?? "Unauthorized"));
              return;
            }
            originalConfig.headers.Authorization = `Bearer ${newToken}`;
            resolve(api(originalConfig));
          });
        });
      }

      originalConfig._retry = true;
      isRefreshing = true;

      try {
        const refreshRes = await api.post<
          unknown,
          { success?: boolean; data?: { token?: string } }
        >("/auth/refresh");
        const nextToken = refreshRes?.data?.token ?? null;

        if (nextToken) {
          localStorage.setItem("token", nextToken);
          originalConfig.headers.Authorization = `Bearer ${nextToken}`;
        }

        flushQueue(nextToken);
        return api(originalConfig);
      } catch {
        flushQueue(null);
        clearAuthClientState();
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
      } finally {
        isRefreshing = false;
      }
    }

    if (
      err.response?.status === 401 &&
      typeof window !== "undefined" &&
      !url.includes("/auth/login")
    ) {
      clearAuthClientState();
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(
      new Error(err.response?.data?.message ?? err.message ?? "Request failed"),
    );
  },
);

export const IMAGE_BASE = `${API_ORIGIN}/uploads`;

export const buildImageUrl = (
  filename: string | null | undefined,
): string | null => (filename ? `${IMAGE_BASE}/${filename}` : null);