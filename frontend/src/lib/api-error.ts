import axios, { AxiosError } from "axios";

// Extend AxiosError globally so `error.apiMessage` is typed everywhere
declare module "axios" {
  export interface AxiosError {
    apiMessage?: string;
  }
}

/**
 * Safely extract a user-friendly error message from any thrown value.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError(error)) {
    return error.apiMessage || error.message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === "string" && error.trim().length > 0) {
    return error;
  }

  return fallback;
}

/**
 * Optional: extract field-level validation errors if your backend returns them
 * e.g. { errors: [{ field: "email", message: "Invalid email" }] }
 */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError(error)) return {};
  const data = error.response?.data as
    | { errors?: Array<{ field?: string; message?: string }> }
    | undefined;

  if (!Array.isArray(data?.errors)) return {};

  return data.errors.reduce<Record<string, string>>((acc, item) => {
    if (item.field && item.message) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
}