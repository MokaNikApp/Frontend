import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import useOnboardingStatus from "../../hooks/useOnboardingStatus";

/**
 * Shown at the top of the mechanic dashboard until onboarding is finished.
 *  - incomplete      → progress + "Continue setup" (resumes at the right step)
 *  - action_required → a document was rejected, go re-upload
 *  - submitted       → calm "under review" note
 *  - approved        → nothing
 */
export default function OnboardingBanner() {
  const { data, isLoading, isError } = useOnboardingStatus();

  // never block or break the dashboard if the status cannot be loaded
  if (isLoading || isError || !data) return null;

  const { phase, steps, doneCount, totalSteps, percent, resumeStep, rejectedDocs } = data;
  if (phase === "approved") return null;

  // ── Under review ───────────────────────────────────────────────────────────
  if (phase === "submitted") {
    return (
      <div className="flex items-start gap-3 p-4 mb-5 border border-blue-100 sm:mb-8 bg-blue-50/70 rounded-2xl">
        <div className="flex items-center justify-center flex-shrink-0 w-9 h-9 bg-white rounded-xl">
          <Clock size={17} className="text-blue-600" />
        </div>
        <div className="min-w-0">
          <p className="text-[14px] font-bold text-gray-900">Your application is under review</p>
          <p className="mt-0.5 text-[12px] sm:text-[13px] text-gray-500">
            We are checking your details and documents. This usually takes 24–48 hours and
            you will get an email once you are approved.
          </p>
        </div>
      </div>
    );
  }

  const needsAction = phase === "action_required";
  const nextLabel = steps.find((s) => s.step === resumeStep)?.label;

  return (
    <section
      className={`mb-5 sm:mb-8 rounded-2xl border p-4 sm:p-5 ${
        needsAction ? "border-red-200 bg-red-50/60" : "border-blue-100 bg-white shadow-sm"
      }`}
    >
      {/* top row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
              needsAction ? "bg-red-100" : "bg-blue-50"
            }`}
          >
            {needsAction ? (
              <AlertTriangle size={18} className="text-red-500" />
            ) : (
              <CheckCircle2 size={18} className="text-blue-600" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] sm:text-base font-bold text-gray-900 leading-tight">
              {needsAction
                ? "A document needs your attention"
                : "Finish setting up your account"}
            </h2>
            <p className="mt-1 text-[12px] sm:text-[13px] text-gray-500">
              {needsAction
                ? `${rejectedDocs.length} document${rejectedDocs.length !== 1 ? "s were" : " was"} rejected. Upload a new one so we can verify you.`
                : "Complete your profile to get verified and start receiving job requests."}
            </p>
          </div>
        </div>

        {resumeStep && (
          <Link
            to={`/booking/${resumeStep}`}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] font-semibold text-white bg-blue-700 rounded-xl hover:bg-blue-800 active:scale-[0.98] transition-all flex-shrink-0"
          >
            {needsAction ? "Fix documents" : "Continue setup"}
            <ArrowRight size={15} />
          </Link>
        )}
      </div>

      {/* progress */}
      {!needsAction && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5 text-[11px] font-semibold">
            <span className="text-gray-500">
              {doneCount} of {totalSteps} steps done
              {nextLabel ? <span className="text-gray-400"> · Next: {nextLabel}</span> : null}
            </span>
            <span className="text-blue-700">{percent}%</span>
          </div>
          <div className="h-2 overflow-hidden bg-gray-100 rounded-full">
            <div
              className="h-2 transition-all duration-500 bg-blue-600 rounded-full"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      )}

      {/* step chips: tap any step to open it */}
      <div className="grid grid-cols-2 gap-2 mt-4 sm:grid-cols-4">
        {steps.map((s) => {
          const isNext = s.step === resumeStep;
          return (
            <Link
              key={s.step}
              to={`/booking/${s.step}`}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-[12px] font-semibold transition-colors ${
                s.done
                  ? "border-emerald-100 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-50"
                  : isNext
                  ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                  : "border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100"
              }`}
            >
              {s.done ? (
                <CheckCircle2 size={15} className="flex-shrink-0" />
              ) : (
                <span
                  className={`flex-shrink-0 w-[15px] h-[15px] rounded-full border-2 text-[8px] leading-none flex items-center justify-center ${
                    isNext ? "border-blue-500" : "border-gray-300"
                  }`}
                >
                  {s.step}
                </span>
              )}
              <span className="truncate">{s.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
