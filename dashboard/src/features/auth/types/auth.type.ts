export interface Role {
  id: number;
  name: string;
  description?: string | null;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role | null;
  isActive?: boolean;
  avatar?: string | null;
  permissions?: string[];
}

export interface LoginCredentials {
  email: string;
  password?: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  success: true;
  message: string;
  data: {
    token: string;
    sessionId?: number;
    user: User;
    permissions: string[];
  };
}

export interface CurrentUserResponse {
  success: true;
  message: string;
  data: {
    user: User;
    permissions?: string[];
  };
}

// Forgot password flow
export type SendOtpPayload = { email: string };
export type SendOtpResponse = { message: string };

export type VerifyOtpPayload = { email: string; otp: string };
export type VerifyOtpResponse = {
  success: boolean;
  message: string;
  data: { resetToken: string; expiresIn: number };
};

export type ResetPasswordPayload = {
  email: string;
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
};
export type ResetPasswordResponse = {
  success: boolean;
  message: string;
};
