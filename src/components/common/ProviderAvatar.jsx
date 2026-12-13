import React, { useState } from "react";

const TONES = {
  gradient: "bg-gradient-to-br from-[#1C52AF] to-blue-400 text-white shadow-sm ring-2 ring-white",
  brand: "bg-[#1C52AF] text-white",
  gray: "bg-gray-200 text-gray-600",
};

/**
 * Mechanic picture for customer pages.
 * Shows the photo when the job's provider has one, otherwise their initials.
 * Size and text size come from className, e.g. "w-12 h-12 text-sm".
 */
export default function ProviderAvatar({
  provider,
  tone = "gradient",
  className = "w-10 h-10 text-sm",
  fallback = "",
}) {
  const [failedUrl, setFailedUrl] = useState(null);

  const p = provider || {};
  const src =
    [p.profileImage, p.avatar, p.profilePhoto, p.photoUrl, p.imageUrl, p.profile?.profileImage]
      .find((v) => typeof v === "string" && v.trim() !== "") || null;

  const initials =
    `${p.firstName?.[0] || ""}${p.lastName?.[0] || ""}`.toUpperCase() || fallback;
  const showImage = src && failedUrl !== src;

  return (
    <div
      className={`rounded-full overflow-hidden flex items-center justify-center font-bold shrink-0 ${TONES[tone] || TONES.gradient} ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={initials ? `${p.firstName || ""} ${p.lastName || ""}`.trim() : "Mechanic"}
          className="object-cover w-full h-full"
          loading="lazy"
          onError={() => setFailedUrl(src)}
        />
      ) : (
        initials
      )}
    </div>
  );
}
