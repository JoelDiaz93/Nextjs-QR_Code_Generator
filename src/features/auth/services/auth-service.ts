import { apiClient } from "@/shared/api/http-client";
import type { AuthCredentials, AuthSession } from "@/features/auth/types/auth";

export interface AuthService {
  signIn(credentials: AuthCredentials): Promise<AuthSession>;
  signUp(credentials: AuthCredentials): Promise<AuthSession>;
}

class ApiAuthService implements AuthService {
  signIn(credentials: AuthCredentials) {
    return apiClient.request<AuthSession>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  }

  signUp(credentials: AuthCredentials) {
    return apiClient.request<AuthSession>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  }
}

export const authService: AuthService = new ApiAuthService();
