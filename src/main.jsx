import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import App from "./App";
import PwaStatus from "./components/pwa/PwaStatus";
import SplashScreen from "./components/pwa/SplashScreen";
import "./index.css";
import "./styles/admin.css";

ReactDOM.createRoot(document.getElementById("root")).render(
<<<<<<< HEAD
    <React.StrictMode>
        <BrowserRouter>
            <ErrorBoundary>
                <SplashScreen />
                <App />
                <PwaStatus />
            </ErrorBoundary>
        </BrowserRouter>
    </React.StrictMode>,
=======
  <React.StrictMode>
    <BrowserRouter>
      <ErrorBoundary>
        <SplashScreen />
        <App />
        <PwaStatus />
      </ErrorBoundary>
    </BrowserRouter>
  </React.StrictMode>,
>>>>>>> feature/dashboard
);

// PWA: register the service worker (offline cache + Firebase push) once the page has loaded.
if ("serviceWorker" in navigator) {
<<<<<<< HEAD
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("/firebase-messaging-sw.js")
            .catch((err) => console.error("[SW] Registration failed:", err));
    });
=======
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/firebase-messaging-sw.js")
      .catch((err) => console.error("[SW] Registration failed:", err));
  });
>>>>>>> feature/dashboard
}
