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
  role: Role | null;
  isActive: boolean;
  permissions: string[];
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
    user: User;
    token: string;
  };
}

export interface CurrentUserResponse {
  success: true;
  message: string;
  data: {
    user: User;
  };
}
