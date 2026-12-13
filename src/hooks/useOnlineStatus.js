// src/hooks/useOnlineStatus.js
//
// The mechanic's Online / Offline switch. Every dashboard page used to keep its own
// `useState(true)`, so the switch jumped back to "Online" on every page change and
// never told the server. This keeps one value for the whole dashboard:
//   - remembered on this device (survives page changes and refreshes)
//   - sent to PATCH /provider/availability (rolled back if the server refuses)
import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";

const KEY = "mec:isOnline";
const EVENT = "mec:isOnline-change";

const read = () => {
  try { return localStorage.getItem(KEY) !== "0"; } catch { return true; }
};
const write = (v) => {
  try { localStorage.setItem(KEY, v ? "1" : "0"); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVENT));
};

/** @param {{sync?: boolean}} opts  sync=false when the page already calls the API itself */
export default function useOnlineStatus({ sync = true } = {}) {
  const [isOnline, setState] = useState(read);

  // keep every mounted component (sidebar + topbar + page) in step
  useEffect(() => {
    const onChange = () => setState(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const setIsOnline = useCallback(
    async (next) => {
      const prev = read();
      const value = typeof next === "function" ? next(prev) : !!next;
      write(value);
      if (!sync) return;
      try {
        await api.patch("/provider/availability", { isOnline: value });
      } catch (err) {
        console.warn("[availability] could not update server:", err?.response?.data || err?.message);
        write(prev); // roll back so the screen matches the server
      }
    },
    [sync]
  );

  return [isOnline, setIsOnline];
}
