import { fetchWithAuth, API_URL } from "./base-http";
import { UserProfile } from "../types/user";
import type { ProfileUpdate } from "../lib/profile";

export const authService = {
  async getProfile(signal?: AbortSignal): Promise<UserProfile> {
    return fetchWithAuth<UserProfile>(`${API_URL}/users/profile`, {
      method: "GET",
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(15000)])
        : AbortSignal.timeout(15000),
      cache: "no-store",
    });
  },

  async updateProfile(data: ProfileUpdate): Promise<{ success: true }> {
    const result = await fetchWithAuth<{ success: true }>(
      `${API_URL}/users/profile`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
    );
    if (!result.success) throw new Error("Profile update failed");
    return result;
  },
  async uploadAvatar(file: File): Promise<{ avatar_url: string }> {
    const body = new FormData();
    body.append("file", file);
    return fetchWithAuth(`${API_URL}/users/profile/avatar`, {
      method: "POST",
      body,
    });
  },
  async removeAvatar(): Promise<{ avatar_url: null }> {
    return fetchWithAuth(`${API_URL}/users/profile/avatar`, {
      method: "DELETE",
    });
  },
};
