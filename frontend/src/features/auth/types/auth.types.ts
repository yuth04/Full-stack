export interface Role {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
}
export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}
export interface VerifyRegisterOtpPayload {
  email: string;
  otp: string;
}
export interface VerifyRegisterOtpResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser & {
      roleId: number;
      isActive: boolean;
      role: {
        id: number;
        name: string;
        description: string;
        isActive: boolean;
      };
      permissions: string[];
    };
  };
}
export interface RegisterOtpResponse {
  email: string;
  expiresIn: number;
}
export interface GoogleAuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
      role: {
        id: number;
        name: string;
      };
      permissions: string[];
    };
  };
}