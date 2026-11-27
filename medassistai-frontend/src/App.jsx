import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MedicalAssistant from "./pages/MedicalAssistant";
import BloodTestAnalysis from "./pages/BloodTestAnalysis";
import AdminPanel from "./pages/AdminPanel";

import {
  LOGOUT_EVENT,
  apiFetch,
  clearSession,
  getSavedPage,
  getStoredUser,
  getToken,
  savePage,
  saveUser,
} from "./services/api";

const PROTECTED_PAGES = [
  "dashboard",
  "medical-assistant",
  "blood-test-analysis",
  "admin",
];

function App() {
  // If a token exists, the user is still logged in after a refresh:
  // go back to the page they were on instead of the login page.
  const [user, setUser] = useState(() =>
    getToken() ? getStoredUser() : null
  );

  const [page, setPage] = useState(() => {
    if (!getToken()) return "login";
    const saved = getSavedPage();
    return PROTECTED_PAGES.includes(saved) ? saved : "dashboard";
  });

  // While we verify the saved token with the server
  const [checkingSession, setCheckingSession] = useState(
    () => !!getToken()
  );

  const [language, setLanguage] = useState("en");
  const [darkMode, setDarkMode] = useState(false);

  // Verify the saved session once at startup
  useEffect(() => {
    if (!getToken()) {
      return;
    }

    apiFetch("/api/users/me")
      .then(async (response) => {
        if (response.ok) {
          const freshUser = await response.json();
          saveUser(freshUser);
          setUser(freshUser);
        }
        // 401 / blocked -> apiFetch already cleared the session
        // and fired LOGOUT_EVENT (handled below).
      })
      .catch(() => {
        // Backend unreachable: keep the saved session, retry later.
      })
      .finally(() => setCheckingSession(false));
  }, []);

  // Token expired / account blocked while using the app
  useEffect(() => {
    const onForcedLogout = () => {
      setUser(null);
      setPage("login");
    };

    window.addEventListener(LOGOUT_EVENT, onForcedLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onForcedLogout);
  }, []);

  // Remember the current page
  useEffect(() => {
    if (PROTECTED_PAGES.includes(page)) {
      savePage(page);
    }
  }, [page]);

  const handleLogin = (loggedUser) => {
    if (loggedUser) setUser(loggedUser);
    setPage("dashboard");
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setPage("login");
  };

  const isAdmin = user?.role === "ADMIN";

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-cyan-50 via-white to-blue-100 text-blue-700">
        Loading...
      </div>
    );
  }

  return (
    <>
      {/* LOGIN */}

      {page === "login" && (
        <Login
          goToRegister={() => setPage("register")}
          goToDashboard={handleLogin}
          language={language}
          setLanguage={setLanguage}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      )}

      {/* REGISTER */}

      {page === "register" && (
        <Register
          goToLogin={() => setPage("login")}
          language={language}
          setLanguage={setLanguage}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      )}

      {/* DASHBOARD */}

      {page === "dashboard" && (
        <Dashboard
          user={user}
          goToMedicalAssistant={() => setPage("medical-assistant")}
          goToBloodTestAnalysis={() => setPage("blood-test-analysis")}
          goToAdmin={() => setPage("admin")}
          goToLogin={handleLogout}
        />
      )}

      {/* MEDICAL ASSISTANT */}

      {page === "medical-assistant" && (
        <MedicalAssistant goToDashboard={() => setPage("dashboard")} />
      )}

      {/* BLOOD TEST ANALYSIS */}

      {page === "blood-test-analysis" && (
        <BloodTestAnalysis goToDashboard={() => setPage("dashboard")} />
      )}

      {/* ADMIN PANEL (admins only) */}

      {page === "admin" && isAdmin && (
        <AdminPanel
          currentUser={user}
          goToDashboard={() => setPage("dashboard")}
        />
      )}
    </>
  );
}

export default App;