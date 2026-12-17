import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1",
  withCredentials: true, // sends HttpOnly cookies automatically
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
});

// Response interceptor — normalize error messages & reduce console noise
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? "no-status";
      const url = error.config?.url ?? "unknown";
      const data = error.response?.data;

      // Normalize message from common backend shapes
      let message: string = error.message || "Request failed";

      if (typeof data === "string" && data.length) {
        message = data;
      } else if (data && typeof data === "object") {
        const d = data as Record<string, unknown>;
        if (typeof d.message === "string" && d.message) message = d.message;
        else if (typeof d.error === "string" && d.error) message = d.error;
        else if (Array.isArray(d.errors) && d.errors.length) {
          // e.g. validation errors: [{ field, message }]
          const first = d.errors[0] as Record<string, unknown>;
          if (typeof first?.message === "string") message = first.message;
        }
      }

      // Quiet the expected 401 on session probe (/auth/me)
      const isSilentAuthProbe = url.includes("/auth/me") && status === 401;

      if (!isSilentAuthProbe) {
        // Only log the normalized message, not the raw {} payload
        console.error(`API Error [${status}] ${url}: ${message}`, data ?? "");
      }

      // Attach a normalized message for UI consumers
      (error as unknown as { apiMessage?: string }).apiMessage = message;
    } else {
      console.error("Non-Axios error:", error);
    }

    return Promise.reject(error);
  },
);

export default api;
