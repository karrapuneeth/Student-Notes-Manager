import { useCallback, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Notes from "./pages/Notes.jsx";
import { fetchNotes, getErrorMessage } from "./services/api.js";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [toast, setToast] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("studyspace-theme") === "dark");

  const refreshNotes = useCallback(async () => {
    setLoading(true);
    try {
      const savedNotes = await fetchNotes();
      setNotes(savedNotes);
      setLoadError("");
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshNotes();
  }, [refreshNotes]);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("studyspace-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div className="app-shell">
      <Navbar darkMode={darkMode} onToggleTheme={() => setDarkMode((value) => !value)} />
      {import.meta.env.VITE_DEMO_MODE === "true" && (
        <div className="demo-banner">
          Preview mode — sample notes are saved only in this browser.
        </div>
      )}
      {loadError && (
        <div className="connection-banner" role="status">
          <span>{loadError}</span>
          <button type="button" onClick={refreshNotes}>Retry</button>
        </div>
      )}
      <main className="page-wrap">
        <Routes>
          <Route
            path="/"
            element={<Dashboard notes={notes} loading={loading} />}
          />
          <Route
            path="/notes"
            element={
              <Notes
                notes={notes}
                loading={loading}
                onRefresh={refreshNotes}
                onNotify={setToast}
              />
            }
          />
          <Route path="*" element={<Dashboard notes={notes} loading={loading} />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span><BookOpenIcon /> Made for curious minds</span>
        <span>Smart Student Notes Manager</span>
      </footer>
      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          <span className="toast-indicator" />
          {toast.message}
        </div>
      )}
    </div>
  );
}

function BookOpenIcon() {
  return <span className="footer-spark" aria-hidden="true">✦</span>;
}
