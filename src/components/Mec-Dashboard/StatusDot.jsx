import React from "react";

/**
 * Small "live" status dot.
 *  - Online  = green dot with a soft expanding ring.
 *  - Offline = red dot that BLINKS (plus a ring) so it is obvious you are not
 *              receiving jobs.
 * Animations are plain CSS (see index.css) so they also run on phones that have
 * "reduce motion" switched on.
 */
export default function StatusDot({ online, size = "md", onDark = false }) {
  const dim = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";
  const color = online
    ? onDark ? "bg-green-400" : "bg-green-500"
    : onDark ? "bg-red-400" : "bg-red-500";

  return (
    <span
      role="img"
      aria-label={online ? "Online" : "Offline"}
      className={`relative inline-flex shrink-0 ${dim}`}
    >
      <span
        className={`absolute inline-flex h-full w-full rounded-full status-dot-ring ${color}`}
        style={{ animationDuration: online ? "1.8s" : "1s" }}
      />
      <span
        className={`relative inline-flex rounded-full ${dim} ${color} ${online ? "" : "status-dot-blink"}`}
      />
    </span>
  );
}
