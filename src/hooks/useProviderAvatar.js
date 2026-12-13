// src/hooks/useProviderAvatar.js
//
// Finds the mechanic's profile picture. Order of preference:
//   1. the picture saved on the provider profile  (GET /provider/profile -> user.profileImage)
//   2. the "profile_photo" document uploaded during onboarding
//   3. whatever was stored at login
// Returns null when there is no picture, so the UI can show initials instead.

import { useQuery } from "@tanstack/react-query";
import api from "../api/axios";
import useOnboardingStatus from "./useOnboardingStatus";

const first = (...vals) =>
  vals.find((v) => typeof v === "string" && v.trim() !== "") || null;

export default function useProviderAvatar() {
  const { data: profile } = useQuery({
    queryKey: ["providerProfile"],
    queryFn: async () => (await api.get("/provider/profile")).data,
    staleTime: 30_000,
    retry: false,
  });

  const { data: onboarding } = useOnboardingStatus();

  let stored = null;
  try { stored = JSON.parse(localStorage.getItem("user") || "null"); } catch { /* ignore */ }

  const photoDoc = onboarding?.review?.documents?.find(
    (d) =>
      (d.type ?? d.documentType) === "profile_photo" &&
      String(d.status).toLowerCase() !== "rejected" &&
      !/\.pdf($|\?)/i.test(d.fileUrl ?? d.url ?? "")
  );

  const user = profile?.user ?? {};
  const avatarUrl = first(
    user.profileImage, user.avatar, profile?.profileImage,
    photoDoc?.fileUrl, photoDoc?.url,
    stored?.profileImage, stored?.avatar
  );

  return { avatarUrl, profile };
}
