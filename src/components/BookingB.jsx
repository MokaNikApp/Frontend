import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiArrowRight,
  HiArrowLeft,
  HiCheck,
  HiChevronDown,
  HiOutlineBadgeCheck,
  HiOutlineBriefcase,
  HiOutlineClock,
  HiOutlineCog,
  HiOutlineGlobe,
  HiOutlineLocationMarker,
  HiOutlineOfficeBuilding,
  HiOutlinePhone,
  HiPlus,
  HiX,
} from "react-icons/hi";
import api from "../api/axios";
import useOnboardingStatus from "../hooks/useOnboardingStatus";

// ─── constants ────────────────────────────────────────────────────────────────
const SPECIALIZATIONS = [
  "Mechanic",
  "Auto Electrician",
  "Panel Beater",
  "Car Spray Painter",
  "Tyre Repairer (Vulcaniser)",
  "Wheel Alignment Specialist",
  "Car AC Repairer",
  "Car Diagnostic Specialist",
  "Car Glass Repairer",
  "Car Upholstery Specialist",
  "Car Servicing Specialist",
  "Mobile Mechanic",
  "Towing Service",
  "Battery Dealer",
  "Spare Parts Dealer",
  "Car Accessories Dealer",
  "Car Wash and Detailing",
  "Car Key and Locksmith Specialist",
  "Gearbox Repairer",
  "Engine Repairer",
  "Radiator Repairer",
  "Brake Repairer",
  "Suspension Repairer",
  "Motorcycle Mechanic",
  "Truck and Heavy-Duty Vehicle Mechanic",
];

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const DEFAULT_HOURS = { open: "09:00", close: "18:00", enabled: true };

// shared input styling so every field looks the same
const inputBase =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-all duration-200 focus:border-[#1D52AF] focus:ring-4 focus:ring-[#1D52AF]/10";

// ─── small building blocks ────────────────────────────────────────────────────
function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl sm:p-6">
      <div className="flex items-start gap-3 mb-5">
        <span className="flex items-center justify-center w-10 h-10 text-[#1D52AF] bg-blue-50 rounded-xl shrink-0">
          <Icon size={20} />
        </span>
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {description && (
            <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

/* input with a leading icon and/or a trailing unit */
function IconInput({ icon: Icon, suffix, className = "", ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          className="absolute text-gray-400 -translate-y-1/2 pointer-events-none left-3.5 top-1/2"
          size={18}
        />
      )}
      <input
        {...props}
        className={`${inputBase} ${Icon ? "pl-10" : ""} ${suffix ? "pr-14" : ""} ${className}`}
      />
      {suffix && (
        <span className="absolute text-xs font-medium text-gray-400 -translate-y-1/2 pointer-events-none right-3.5 top-1/2">
          {suffix}
        </span>
      )}
    </div>
  );
}

function Select({ children, ...props }) {
  return (
    <div className="relative">
      <select {...props} className={`${inputBase} appearance-none pr-10`}>
        {children}
      </select>
      <HiChevronDown
        className="absolute text-gray-400 -translate-y-1/2 pointer-events-none right-3.5 top-1/2"
        size={18}
      />
    </div>
  );
}

function TagInput({ value, onChange, placeholder }) {
  const [input, setInput] = useState("");

  const add = () => {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInput("");
  };

  const remove = (item) => onChange(value.filter((v) => v !== item));

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder={placeholder}
          className={inputBase}
        />
        <button
          type="button"
          onClick={add}
          aria-label="Add"
          className="flex items-center justify-center px-4 text-white transition-all bg-[#1D52AF] rounded-xl hover:bg-blue-800 active:scale-95"
        >
          <HiPlus size={18} />
        </button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 py-1.5 pl-3 pr-2 text-xs font-medium text-[#1D52AF] bg-blue-50 border border-blue-100 rounded-full"
            >
              {item}
              <button
                type="button"
                onClick={() => remove(item)}
                aria-label={`Remove ${item}`}
                className="p-0.5 rounded-full hover:bg-blue-100 hover:text-red-500 transition-colors"
              >
                <HiX size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function MultiSelect({ options, value, onChange }) {
  const toggle = (opt) =>
    onChange(
      value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt],
    );

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 active:scale-95 ${
              active
                ? "bg-[#1D52AF] text-white border-[#1D52AF] shadow-sm"
                : "bg-white text-gray-600 border-gray-300 hover:border-[#1D52AF] hover:text-[#1D52AF]"
            }`}
          >
            {active && <HiCheck size={13} />}
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D52AF] focus-visible:ring-offset-2 ${
        checked ? "bg-[#1D52AF]" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-[22px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

// ─── main component ───────────────────────────────────────────────────────────
const BookingB = ({ currentStep = 2, totalSteps = 4 }) => {
  const navigate = useNavigate();

  // ── form state ──
  const [form, setForm] = useState({
    yearsOfExperience: "",
    workshopName: "",
    primarySpecialization: "",
    serviceAreas: [], // array of strings
    secondarySpecializations: [],
    serviceRadius: "",
    yearsInBusiness: "",
    businessPhoneNumber: "",
    taxId: "",
    certifications: [],
    website: "",
    description: "",
  });

  const [businessHours, setBusinessHours] = useState(
    Object.fromEntries(DAYS.map((d) => [d, { ...DEFAULT_HOURS }])),
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── Coming back later? Pre-fill whatever was already saved ──
  const { data: onboarding } = useOnboardingStatus();
  const prefilled = useRef(false);

  useEffect(() => {
    const pd = onboarding?.review?.professionalDetails;
    if (!pd || prefilled.current) return;
    prefilled.current = true;

    const str = (v) => (v === undefined || v === null ? "" : String(v));
    const list = (v) => (Array.isArray(v) ? v : []);

    // only fill fields the provider has not typed into yet
    setForm((prev) => ({
      ...prev,
      yearsOfExperience: prev.yearsOfExperience || str(pd.yearsOfExperience),
      yearsInBusiness: prev.yearsInBusiness || str(pd.yearsInBusiness),
      workshopName: prev.workshopName || str(pd.workshopName),
      primarySpecialization:
        prev.primarySpecialization || str(pd.specialization ?? pd.primarySpecialization),
      secondarySpecializations: prev.secondarySpecializations.length
        ? prev.secondarySpecializations
        : list(pd.secondarySpecializations),
      serviceAreas: prev.serviceAreas.length ? prev.serviceAreas : list(pd.serviceAreas),
      serviceRadius: prev.serviceRadius || str(pd.serviceRadius),
      businessPhoneNumber: prev.businessPhoneNumber || str(pd.businessPhoneNumber),
      taxId: prev.taxId || str(pd.taxId),
      certifications: prev.certifications.length ? prev.certifications : list(pd.certifications),
      website: prev.website || str(pd.website),
      description: prev.description || str(pd.description),
    }));

    // business hours are saved as { monday: "09:00-18:00", ... }
    const saved = pd.businessHours;
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
      const parsed = {};
      let found = false;
      DAYS.forEach((d) => {
        const m = /^(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})$/.exec(String(saved[d] ?? ""));
        if (m) {
          found = true;
          parsed[d] = { open: m[1], close: m[2], enabled: true };
        } else {
          parsed[d] = { ...DEFAULT_HOURS, enabled: false };
        }
      });
      if (found) setBusinessHours(parsed);
    }
  }, [onboarding]);

  const set = (key) => (val) => setForm((prev) => ({ ...prev, [key]: val }));

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const updateHour = (day, field, value) =>
    setBusinessHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));

  const toggleDay = (day) =>
    setBusinessHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], enabled: !prev[day].enabled },
    }));

  // copy Monday's opening and closing time to every day
  const applyMondayToAll = () =>
    setBusinessHours((prev) =>
      Object.fromEntries(
        DAYS.map((d) => [
          d,
          { ...prev[d], open: prev.monday.open, close: prev.monday.close },
        ]),
      ),
    );

  // build the business-hours payload the backend expects
  const buildHoursPayload = () =>
    Object.fromEntries(
      DAYS.filter((d) => businessHours[d].enabled).map((d) => [
        d,
        `${businessHours[d].open}-${businessHours[d].close}`,
      ]),
    );

  // ── api call ──
  const handleNext = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const payload = {
      yearsOfExperience: Number(form.yearsOfExperience),
      workshopName: form.workshopName || undefined,
      primarySpecialization: form.primarySpecialization,
      serviceAreas: form.serviceAreas,
      secondarySpecializations: form.secondarySpecializations,
      serviceRadius: Number(form.serviceRadius),
      yearsInBusiness: Number(form.yearsInBusiness),
      businessHours: buildHoursPayload(),
      businessPhoneNumber: form.businessPhoneNumber,
      taxId: form.taxId || undefined,
      certifications: form.certifications,
      website: form.website || undefined,
      description: form.description,
    };

    try {
      await api.put("/provider/onboarding/professional-details", payload);
      navigate(`/booking/${currentStep + 1}`);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => navigate(`/booking/${currentStep - 1}`);

  // ─── render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen px-3 py-6 bg-gradient-to-br from-gray-100 via-white to-blue-50 sm:px-6 sm:py-10">
      <div className="w-full max-w-3xl mx-auto">
        {/* ── header ── */}
        <header className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold tracking-wider text-[#1D52AF] uppercase">
              Step {currentStep} of {totalSteps}
            </span>
            <span className="text-xs text-gray-500">Onboarding progress</span>
          </div>

          {/* segmented progress */}
          <div className="flex gap-1.5 mb-6">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                  i < currentStep ? "bg-[#1D52AF]" : "bg-gray-200"
                }`}
              />
            ))}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-2xl">
            Professional Details
          </h1>
          <p className="mt-1.5 text-sm text-gray-600 sm:text-base">
            Tell us about your expertise and service location so we can match
            you with the right jobs.
          </p>
        </header>

        {/* ── error banner ── */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 mb-5 text-sm text-red-700 border border-red-200 bg-red-50 rounded-xl"
          >
            <HiX className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleNext} className="space-y-5">
          {/* ═════════════════ 1. EXPERIENCE ═════════════════ */}
          <Section
            icon={HiOutlineBadgeCheck}
            title="Experience"
            description="How long you have been doing this work."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Years of Experience *">
                <IconInput
                  type="number"
                  min="0"
                  value={form.yearsOfExperience}
                  onChange={setField("yearsOfExperience")}
                  required
                  suffix="years"
                  placeholder="e.g. 6"
                />
              </Field>

              <Field label="Years in Business *">
                <IconInput
                  type="number"
                  min="0"
                  value={form.yearsInBusiness}
                  onChange={setField("yearsInBusiness")}
                  required
                  suffix="years"
                  placeholder="e.g. 4"
                />
              </Field>
            </div>

            <Field
              label="About Your Business *"
              hint="Briefly describe your services and expertise."
            >
              <textarea
                value={form.description}
                onChange={setField("description")}
                required
                rows={4}
                className={`${inputBase} resize-none`}
                placeholder="Quality auto repairs with 6 years experience..."
              />
            </Field>
          </Section>

          {/* ═════════════════ 2. SPECIALIZATION ═════════════════ */}
          <Section
            icon={HiOutlineCog}
            title="Specialization"
            description="Choose your main trade, then add any others you offer."
          >
            <Field label="Primary Specialization *">
              <Select
                value={form.primarySpecialization}
                onChange={setField("primarySpecialization")}
                required
              >
                <option value="" disabled>
                  Select primary specialization
                </option>
                {SPECIALIZATIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label={`Secondary Specializations${
                form.secondarySpecializations.length
                  ? ` (${form.secondarySpecializations.length} selected)`
                  : ""
              }`}
              hint="Select all that apply."
            >
              <MultiSelect
                options={SPECIALIZATIONS.filter(
                  (s) => s !== form.primarySpecialization,
                )}
                value={form.secondarySpecializations}
                onChange={set("secondarySpecializations")}
              />
            </Field>

            <Field
              label="Certifications"
              hint="Press Enter or click + to add each certification."
            >
              <TagInput
                value={form.certifications}
                onChange={set("certifications")}
                placeholder="e.g. ASE Certified"
              />
            </Field>
          </Section>

          {/* ═════════════════ 3. BUSINESS INFO ═════════════════ */}
          <Section
            icon={HiOutlineOfficeBuilding}
            title="Business Information"
            description="How customers can find and contact you."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Workshop Name (Optional)">
                <IconInput
                  icon={HiOutlineBriefcase}
                  type="text"
                  value={form.workshopName}
                  onChange={setField("workshopName")}
                  placeholder="Acme Auto Repair"
                />
              </Field>

              <Field label="Business Phone *">
                <IconInput
                  icon={HiOutlinePhone}
                  type="tel"
                  value={form.businessPhoneNumber}
                  onChange={setField("businessPhoneNumber")}
                  required
                  placeholder="+234 xxx xxx xxxx"
                />
              </Field>

              <Field label="Website (Optional)">
                <IconInput
                  icon={HiOutlineGlobe}
                  type="url"
                  value={form.website}
                  onChange={setField("website")}
                  placeholder="https://yourbusiness.com"
                />
              </Field>

              <Field label="Tax ID (Optional)">
                <IconInput
                  type="text"
                  value={form.taxId}
                  onChange={setField("taxId")}
                  placeholder="12-3456789"
                />
              </Field>
            </div>
          </Section>

          {/* ═════════════════ 4. SERVICE AREA ═════════════════ */}
          <Section
            icon={HiOutlineLocationMarker}
            title="Service Area"
            description="Where you are available to work."
          >
            <Field
              label="Service Cities / Areas *"
              hint="Press Enter or click + to add each area."
            >
              <TagInput
                value={form.serviceAreas}
                onChange={set("serviceAreas")}
                placeholder="e.g. Ikeja"
              />
              {form.serviceAreas.length === 0 && (
                <p className="mt-1.5 text-xs text-red-500">
                  At least one service area is required.
                </p>
              )}
            </Field>

            <div className="sm:max-w-xs">
              <Field label="Service Radius *">
                <IconInput
                  icon={HiOutlineLocationMarker}
                  type="number"
                  min="1"
                  value={form.serviceRadius}
                  onChange={setField("serviceRadius")}
                  required
                  suffix="km"
                  placeholder="e.g. 25"
                />
              </Field>
            </div>
          </Section>

          {/* ═════════════════ 5. BUSINESS HOURS ═════════════════ */}
          <Section
            icon={HiOutlineClock}
            title="Business Hours"
            description="Switch off the days you are closed."
          >
            <div className="flex justify-end -mt-2">
              <button
                type="button"
                onClick={applyMondayToAll}
                className="text-xs font-semibold text-[#1D52AF] hover:underline"
              >
                Apply Monday's hours to all days
              </button>
            </div>

            <div className="overflow-hidden border border-gray-200 divide-y divide-gray-100 rounded-xl">
              {DAYS.map((day) => {
                const h = businessHours[day];
                const dayLabel = day.charAt(0).toUpperCase() + day.slice(1);
                return (
                  <div
                    key={day}
                    className={`flex flex-col gap-2 px-4 py-3 transition-colors sm:flex-row sm:items-center sm:gap-4 ${
                      h.enabled ? "bg-white" : "bg-gray-50"
                    }`}
                  >
                    {/* day + switch */}
                    <div className="flex items-center justify-between sm:w-44 sm:shrink-0">
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={h.enabled}
                          onChange={() => toggleDay(day)}
                          label={`${dayLabel} open`}
                        />
                        <span
                          className={`text-sm font-medium ${
                            h.enabled ? "text-gray-800" : "text-gray-400"
                          }`}
                        >
                          {dayLabel}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-medium sm:hidden ${
                          h.enabled ? "text-emerald-600" : "text-gray-400"
                        }`}
                      >
                        {h.enabled ? "Open" : "Closed"}
                      </span>
                    </div>

                    {/* time range */}
                    {h.enabled ? (
                      <div className="flex items-center gap-2 sm:flex-1 sm:min-w-0">
                        <input
                          type="time"
                          value={h.open}
                          onChange={(e) =>
                            updateHour(day, "open", e.target.value)
                          }
                          aria-label={`${dayLabel} opening time`}
                          className="flex-1 min-w-0 px-3 py-2.5 text-sm text-gray-900 bg-white border border-gray-300 outline-none rounded-lg focus:border-[#1D52AF] focus:ring-4 focus:ring-[#1D52AF]/10"
                        />
                        <span className="px-1 text-xs font-medium text-gray-400 shrink-0">
                          to
                        </span>
                        <input
                          type="time"
                          value={h.close}
                          onChange={(e) =>
                            updateHour(day, "close", e.target.value)
                          }
                          aria-label={`${dayLabel} closing time`}
                          className="flex-1 min-w-0 px-3 py-2.5 text-sm text-gray-900 bg-white border border-gray-300 outline-none rounded-lg focus:border-[#1D52AF] focus:ring-4 focus:ring-[#1D52AF]/10"
                        />
                      </div>
                    ) : (
                      <span className="hidden text-sm text-gray-400 sm:block">
                        Closed
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </Section>

          {/* ═════════════════ ACTIONS (sticky) ═════════════════ */}
          <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-3 px-4 py-4 -mx-3 border-t border-gray-200 bg-white/90 backdrop-blur sm:mx-0 sm:flex-row sm:rounded-2xl sm:border sm:shadow-lg">
            <button
              type="button"
              onClick={handleBack}
              disabled={isLoading}
              className="flex items-center justify-center flex-1 basis-0 gap-2 px-4 py-3 text-sm font-semibold text-gray-700 transition-all bg-white border border-gray-300 rounded-xl hover:bg-gray-50 active:scale-[0.98] disabled:opacity-50"
            >
              <HiArrowLeft /> Back
            </button>
            <button
              type="submit"
              disabled={
                isLoading ||
                form.serviceAreas.length === 0 ||
                !DAYS.some((d) => businessHours[d].enabled)
              }
              className="flex items-center justify-center flex-1 basis-0 gap-2 px-4 py-3 text-sm font-semibold text-white transition-all bg-[#1D52AF] rounded-xl shadow-sm hover:bg-blue-800 hover:shadow-md active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  Next Step <HiArrowRight />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingB;
