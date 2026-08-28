import { apiClient } from "@/shared/api/http-client";
import { getAccessToken } from "@/features/auth/services/auth-storage";
import type { AnalyticsOverview } from "@/features/analytics/types/analytics";

export const analyticsService = {
  overview() {
    const token = getAccessToken();
    if (!token) throw new Error("AUTH_REQUIRED");

    return apiClient.request<AnalyticsOverview>("/api/analytics/overview", {
      token,
      cache: "no-store",
    });
  },
};
