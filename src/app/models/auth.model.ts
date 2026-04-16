export interface AuthResponse {
  token: string;
  refreshToken: string;
  email: string;
  name: string;
  role: string;
  userId: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}
