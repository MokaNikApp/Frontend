import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import {
  FiGrid,
  FiClipboard,
  FiTool,
  FiCheckCircle,
  FiDollarSign,
  FiCreditCard,
  FiCalendar,
  FiMessageSquare,
  FiUser,
  FiSettings,
  FiLogOut,
  FiUserCheck,
} from "react-icons/fi";
import useOnboardingStatus from "../../hooks/useOnboardingStatus";
import StatusDot from "./StatusDot";

export default function Sidebar({ isOpen, toggleSidebar, isOnline, setIsOnline }) {
  const location = useLocation();

  // onboarding progress (shared cache with the dashboard banner)
  const { data: onboarding } = useOnboardingStatus();
  const showSetup =
    onboarding &&
    (onboarding.phase === "incomplete" || onboarding.phase === "action_required") &&
    onboarding.resumeStep;

  // ---------------------------------------------------------------------------
  // SYNC WITH TANSTACK QUERY CACHE (Matches JobRequests.jsx)
  // ---------------------------------------------------------------------------
  const { data: incomingData } = useQuery({
    queryKey: ["jobsAvailable"],
    queryFn: async () => {
      const res = await api.get("/jobs/provider/available");
      return res.data;
    },
    // Optional: Auto-poll the server every 15 seconds to look for new incoming customer requests
    refetchInterval: 15000, 
  });

  // Handle both flat array payloads and paginated envelope structures safely
  const incomingJobsCount = Array.isArray(incomingData)
    ? incomingData.length
    : Array.isArray(incomingData?.data)
      ? incomingData.data.length
      : 0;

  const linkClass = (path) =>
    `flex items-center font-semibold gap-2 px-2 py-2 rounded-md transition-colors ${
      location.pathname === path
        ? "text-blue-600 bg-blue-50"
        : "text-gray-600 hover:bg-gray-100"
    }`;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <div
        className={`
          fixed z-50 top-0 left-0 bg-white w-64 border-r border-gray-200 flex flex-col
          transform transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:shrink-0
        `}
        style={{ height: "100vh", overflowY: "auto" }}
      >

        {/* LOGO */}
        <div className="flex items-center gap-3 px-6 pt-6 pb-4">
          <div className="bg-blue-700 p-2 rounded-lg">
            <FiTool className="text-white text-lg" />
          </div>
          <div>
            <h2 className="font-bold text-gray-800">MokaNik</h2>
            <p className="text-xs text-gray-400">Mechanic Portal</p>
          </div>
        </div>

        {/* NAV LINKS */}
        <div className="px-6 py-2">
          <div className="space-y-1 text-sm">

            <Link to="/mec-dashboard" className={linkClass("/mec-dashboard")}>
              <FiGrid /> Dashboard
            </Link>

            {/* Resume onboarding — only while it is unfinished */}
            {showSetup && (
              <Link
                to={`/booking/${onboarding.resumeStep}`}
                className="flex items-center justify-between px-2 py-2 font-semibold text-amber-700 transition-colors rounded-md bg-amber-50 hover:bg-amber-100"
              >
                <span className="flex items-center gap-2">
                  <FiUserCheck /> Complete Setup
                </span>
                <span className="px-2 py-0.5 text-xs font-bold text-white rounded-full bg-amber-500">
                  {onboarding.phase === "action_required" ? "!" : `${onboarding.percent}%`}
                </span>
              </Link>
            )}

            <Link
              to="/mec-dashboard/job-requests"
              className={`flex items-center font-semibold justify-between px-2 py-2 rounded-md transition-colors ${
                location.pathname === "/mec-dashboard/job-requests"
                  ? "text-blue-600 bg-blue-50"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <span className="flex items-center gap-2">
                <FiClipboard /> Job Requests
              </span>
              {/* DYNAMIC REAL-TIME BADGE COUNTER */}
              {incomingJobsCount > 0 && (
                <span className="bg-blue-700 text-white text-xs px-2 py-0.5 rounded-full font-bold animate-pulse">
                  {incomingJobsCount}
                </span>
              )}
            </Link>

            <Link to="/mec-dashboard/active-jobs" className={linkClass("/mec-dashboard/active-jobs")}>
              <FiTool /> Active Jobs
            </Link>

            <Link to="/mec-dashboard/completed-jobs" className={linkClass("/mec-dashboard/completed-jobs")}>
              <FiCheckCircle /> Completed Jobs
            </Link>

            <Link to="/mec-dashboard/mec-payments" className={linkClass("/mec-dashboard/mec-payments")}>
              <FiDollarSign /> Payments
            </Link>

            <Link to="/mec-dashboard/wallet" className={linkClass("/mec-dashboard/wallet")}>
              <FiCreditCard /> Wallet
            </Link>

            <Link to="/mec-dashboard/schedule" className={linkClass("/mec-dashboard/schedule")}>
              <FiCalendar /> Schedule
            </Link>


            <p className="text-xs text-gray-400 font-bold mt-6 px-2">ACCOUNT</p>

            <Link to="/mec-dashboard/profile" className={linkClass("/mec-dashboard/profile")}>
              <FiUser /> Profile
            </Link>

            <Link to="/mec-dashboard/mec-settings" className={linkClass("/mec-dashboard/settings")}>
              <FiSettings /> Settings
            </Link>

            <Link to="/login" className="flex items-center font-semibold gap-2 px-2 py-2 rounded-md text-red-500 hover:bg-red-50">
              <FiLogOut /> Logout
            </Link>

          </div>
        </div>

        {/* STATUS BLOCK */}
        <div className="px-6 py-4 mt-2">
          <div className="bg-blue-700 rounded-xl p-4 flex flex-col gap-3">
            <div>
              <p className="text-white text-xs font-semibold uppercase tracking-wide opacity-70">
                Status
              </p>
              <p className="text-white font-bold text-sm mt-0.5 flex items-center gap-2">
                <StatusDot online={isOnline} onDark />
                {isOnline ? "You are Online" : "You are Offline"}
              </p>
            </div>
            <button
              onClick={() => setIsOnline(!isOnline)}
              className={`w-full py-2 rounded-lg text-sm font-semibold transition-colors ${
                isOnline
                  ? "bg-white text-blue-700 hover:bg-blue-50"
                  : "bg-green-500 text-white hover:bg-green-600"
              }`}
            >
              {isOnline ? "Go Offline" : "Go Online"}
            </button>
          </div>
        </div>

      </div>
    </>
  );
}