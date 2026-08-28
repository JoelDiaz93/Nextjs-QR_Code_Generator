import { apiClient } from "@/shared/api/http-client";
import { getAccessToken } from "@/features/auth/services/auth-storage";

export type DynamicQr = {
  id: string;
  slug: string;
  name: string;
  targetUrl: string;
  isActive: boolean;
  shortUrl: string;
  expiresAt: string | null;
  createdAt: string;
};

type CreateDynamicQrInput = {
  name: string;
  targetUrl: string;
  slug?: string;
  expiresAt?: string | null;
};

type UpdateDynamicQrInput = {
  name: string;
  targetUrl: string;
  isActive: boolean;
  expiresAt?: string | null;
};

function requiredToken() {
  const token = getAccessToken();
  if (!token) throw new Error("AUTH_REQUIRED");
  return token;
}

export const qrCodeService = {
  list() {
    return apiClient.request<DynamicQr[]>("/api/qrcodes", {
      token: requiredToken(),
      cache: "no-store",
    });
  },

  create(input: CreateDynamicQrInput) {
    return apiClient.request<DynamicQr>("/api/qrcodes", {
      method: "POST",
      token: requiredToken(),
      body: JSON.stringify(input),
    });
  },

  update(id: string, input: UpdateDynamicQrInput) {
    return apiClient.request<DynamicQr>(`/api/qrcodes/${id}`, {
      method: "PUT",
      token: requiredToken(),
      body: JSON.stringify(input),
    });
  },

  remove(id: string) {
    return apiClient.request<void>(`/api/qrcodes/${id}`, {
      method: "DELETE",
      token: requiredToken(),
    });
  },
};
