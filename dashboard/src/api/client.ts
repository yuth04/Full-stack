import axios, { AxiosError } from "axios";

// export const api = axios.create({
//   baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
// });
const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

export const api = axios.create({
  baseURL: `${API_ORIGIN}/api/v1`,
});
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (err: AxiosError<{ message?: string }>) => {
    // Auto-logout on 401
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
      document.cookie = "role=; path=/; max-age=0; SameSite=Lax";
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(
      new Error(err.response?.data?.message ?? err.message ?? "Request failed"),
    );
  },
);

export const IMAGE_BASE =
  (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(
    /\/api$/,
    "",
  ) + "/uploads";

export const buildImageUrl = (
  filename: string | null | undefined,
): string | null => (filename ? `${IMAGE_BASE}/${filename}` : null);
