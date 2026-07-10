export interface LoginRequest {
  login: string;
  password: string;
}

export interface RegisterRequest {
  login: string;
  password: string;
  nome: string;
}

export interface AuthResponse {
  accessToken: string;
  login: string;
  nome: string;
}
