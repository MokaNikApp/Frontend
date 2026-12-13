import React, { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FiBell, FiX } from "react-icons/fi";
import api from "../../api/axios";
import { useFcmToken } from "../../hooks/useFcmToken";

/**
 * Push notifications for the mechanic dashboard (mounted once, inside Topbar).
 *
 * Why this exists: the mechanic portal never asked for notification permission and
 * never sent the device's FCM token to the backend, so the server had nobody to push to.
 *
 *  1. permission not asked yet  -> small card with an "Enable" button
 *     (browsers only allow the prompt after a tap, and iPhone needs it too)
 *  2. permission granted        -> token is saved on the server (PUT /notifications/enable,
 *     the same endpoint the customer app uses), re-sent whenever the token changes
 *  3. message arrives while the dashboard is open -> in-app toast + job list refresh
 *     (Firebase does NOT show a system notification for the tab you are looking at)
 */
const REG_KEY = "mec:fcmRegisteredToken";
const DISMISS_KEY = "mec:pushPromptDismissedAt";
const DISMISS_DAYS = 3;

const safeGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* blocked */ } };

export default function PushPrompt() {
  const qc = useQueryClient();
  const { token, permission, error, lastMessage, requestPermissionAndToken } = useFcmToken();
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [toast, setToast] = useState(null);
  const [dismissed, setDismissed] = useState(() => {
    const at = Number(safeGet(DISMISS_KEY));
    return at && Date.now() - at < DISMISS_DAYS * 864e5;
  });
  const registering = useRef(false);

  const supported = typeof window !== "undefined" && "Notification" in window;

  // 2. save the token on the server
  useEffect(() => {
    if (!token || !localStorage.getItem("token")) return;
    if (safeGet(REG_KEY) === token || registering.current) return;
    registering.current = true;
    api
      .put("/notifications/enable", { deviceType: "WEB", notificationToken: token })
      .then(() => { safeSet(REG_KEY, token); setSaveError(null); })
      .catch((err) => {
        console.error("[push] could not save device token:", err?.response?.status, err?.response?.data);
        setSaveError("Could not turn on push notifications. Please try again.");
      })
      .finally(() => { registering.current = false; });
  }, [token]);

  // 3. message while the dashboard is open
  useEffect(() => {
    if (!lastMessage) return;
    setToast({
      title: lastMessage.notification.title || "New notification",
      body: lastMessage.notification.body || "",
    });
    qc.invalidateQueries({ queryKey: ["jobsAvailable"] });
    qc.invalidateQueries({ queryKey: ["providerDashboardDetails"] });
    const t = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(t);
  }, [lastMessage, qc]);

  const enable = async () => {
    setBusy(true);
    setSaveError(null);
    try { await requestPermissionAndToken(); } finally { setBusy(false); }
  };

  const dismiss = () => {
    safeSet(DISMISS_KEY, String(Date.now()));
    setDismissed(true);
  };

  const showCard = supported
    ? (permission === "default" && !dismissed) || (permission === "granted" && (error || saveError))
    : !dismissed && !!error; // e.g. iPhone Safari tab: explain how to enable

  return (
    <>
      {toast && (
        <div role="status" className="fixed z-[60] top-4 right-4 left-4 sm:left-auto sm:w-80 rounded-xl border border-blue-100 bg-white p-4 shadow-xl">
          <div className="flex items-start gap-3">
            <FiBell className="mt-0.5 text-blue-600 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900 truncate">{toast.title}</p>
              {toast.body && <p className="mt-0.5 text-xs text-gray-500">{toast.body}</p>}
            </div>
            <button onClick={() => setToast(null)} aria-label="Close" className="text-gray-400 hover:text-gray-600"><FiX /></button>
          </div>
        </div>
      )}

      {showCard && (
        <div className="fixed z-[55] bottom-4 right-4 left-4 sm:left-auto sm:w-80 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-9 h-9 text-blue-600 rounded-xl bg-blue-50 shrink-0"><FiBell /></div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900">Get new job alerts</p>
              <p className="mt-0.5 text-xs text-gray-500">
                {saveError || error || "Turn on push notifications so you hear about new job requests even when this page is closed."}
              </p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={enable}
                  disabled={busy}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60"
                >
                  {busy ? "Enabling…" : permission === "granted" ? "Try again" : "Enable"}
                </button>
                <button onClick={dismiss} className="px-3 py-1.5 text-xs font-semibold text-gray-500 rounded-lg hover:bg-gray-100">
                  Not now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
