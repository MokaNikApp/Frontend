// src/hooks/useOnboardingStatus.js
//
// Works out how far a provider has got with onboarding, from the same
// GET /provider/onboarding/review response that the "Review" step already uses.
// Used by the dashboard banner, the sidebar link, and the booking steps (to
// pre-fill saved data when a provider comes back to finish later).

import { useQuery } from "@tanstack/react-query";
import api from "../api/axios";

// Documents the provider must have uploaded (same list as BookingC)
export const REQUIRED_DOCS = [
  "mechanic_certification",
  "government_id",
  "profile_photo",
];

export const ONBOARDING_STEPS = [
  { step: 1, key: "personal", label: "Personal information" },
  { step: 2, key: "professional", label: "Professional details" },
  { step: 3, key: "documents", label: "Document verification" },
  { step: 4, key: "review", label: "Review & submit" },
];

// Backend status words that mean "the application has been submitted"
const SUBMITTED_WORDS = [
  "submitted", "pending", "pending_review", "pending_approval",
  "under_review", "in_review", "reviewing",
  "approved", "verified", "active",
];
// ...and the ones that mean the provider is fully approved
const APPROVED_WORDS = ["approved", "verified", "active"];

const norm = (v) => String(v ?? "").toLowerCase().trim().replace(/[\s-]+/g, "_");
const hasValue = (v) => v !== undefined && v !== null && String(v).trim() !== "";

// ── "Submitted" memory on this device ────────────────────────────────────────
// BookingD calls markOnboardingSubmitted() after a successful submit. It is a
// fallback in case the review endpoint does not return a status word.
const currentUserId = () => {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    return u?.id ?? u?._id ?? u?.userId ?? localStorage.getItem("userId") ?? "me";
  } catch {
    return localStorage.getItem("userId") ?? "me";
  }
};
const flagKey = () => `onboardingSubmitted:${currentUserId()}`;

export const markOnboardingSubmitted = () => {
  try { localStorage.setItem(flagKey(), "1"); } catch { /* storage blocked */ }
};
const wasSubmittedHere = () => {
  try { return localStorage.getItem(flagKey()) === "1"; } catch { return false; }
};

// ── Pure calculation ─────────────────────────────────────────────────────────
export function computeOnboardingStatus(review) {
  const pi   = review?.personalInformation ?? {};
  const pd   = review?.professionalDetails ?? {};
  const docs = Array.isArray(review?.documents) ? review.documents : [];

  const statusWord = norm(
    review?.status ?? review?.applicationStatus ??
    review?.onboardingStatus ?? review?.verificationStatus
  );

  const submitted =
    review?.submitted === true ||
    SUBMITTED_WORDS.includes(statusWord) ||
    wasSubmittedHere();
  const approved = APPROVED_WORDS.includes(statusWord);

  // a required document counts only if it exists and was not rejected
  const rejectedDocs = docs.filter((d) => norm(d.status) === "rejected");
  const docOk = (type) =>
    docs.some((d) => d.type === type && norm(d.status) !== "rejected");

  const done = {
    personal: hasValue(pi.fullName) || hasValue(pi.email),
    professional:
      hasValue(pd.specialization ?? pd.primarySpecialization) &&
      hasValue(pd.yearsOfExperience) &&
      Array.isArray(pd.serviceAreas) && pd.serviceAreas.length > 0 &&
      hasValue(pd.businessPhoneNumber),
    documents: REQUIRED_DOCS.every(docOk),
    review: submitted,
  };

  const steps = ONBOARDING_STEPS.map((s) => ({ ...s, done: !!done[s.key] }));
  const doneCount = steps.filter((s) => s.done).length;
  const nextStep = steps.find((s) => !s.done)?.step ?? null;

  let phase = "incomplete";
  if (approved) phase = "approved";
  else if (submitted && rejectedDocs.length > 0) phase = "action_required";
  else if (submitted) phase = "submitted";

  return {
    phase,                      // incomplete | submitted | action_required | approved
    steps,
    doneCount,
    totalSteps: steps.length,
    percent: Math.round((doneCount / steps.length) * 100),
    // where "Continue setup" should go
    resumeStep: phase === "action_required" ? 3 : nextStep,
    rejectedDocs,
    review,                     // raw response, used to pre-fill the forms
  };
}

// ── Hook ─────────────────────────────────────────────────────────────────────
export default function useOnboardingStatus({ enabled = true } = {}) {
  return useQuery({
    queryKey: ["onboardingStatus"],
    enabled,
    retry: false,
    staleTime: 30_000,
    refetchOnMount: "always",      // always fresh when a page opens
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data } = await api.get("/provider/onboarding/review");
      return computeOnboardingStatus(data);
    },
  });
}
