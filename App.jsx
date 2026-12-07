import { useCallback, useEffect, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { apiRequest } from "./api.js";
import AccountManagement from "./AccountManagement.jsx";
import Dashboard from "./Dashboard.jsx";
import Login from "./Login.jsx";
import Register from "./Register.jsx";
import Reports from "./Reports.jsx";
import ResidentTasks from "./ResidentTasks.jsx";
import Resources from "./Resources.jsx";
import Tasks from "./Tasks.jsx";

const SESSION_KEY = "respondly-session";
const PREVIOUS_SESSION_KEY = "fieldlink-session";

const sharedNavigation = [
  { id: "dashboard", path: "/", label: "Overview", symbol: "⌂" },
  { id: "reports", path: "/reports", label: "Incidents", symbol: "◎" },
];

const navigationByRole = {
  Resident: [
    ...sharedNavigation,
    { id: "resident-tasks", path: "/resident-tasks", label: "Resident tasks", symbol: "＋" },
  ],
  Volunteer: [
    ...sharedNavigation,
    { id: "volunteer-tasks", path: "/volunteer-tasks", label: "My volunteer tasks", symbol: "▤" },
  ],
  Manager: [
    ...sharedNavigation,
    { id: "manager-tasks", path: "/manager-tasks", label: "Manage volunteer tasks", symbol: "▤" },
    { id: "resident-tasks", path: "/resident-tasks", label: "Resident tasks", symbol: "＋" },
    { id: "resources", path: "/resources", label: "Supplies", symbol: "▦" },
  ],
};

function Toast({ type, message, onDismiss }) {
  const isError = type === "error";
  return (
    <div className={`toast toast--${type}`} role={isError ? "alert" : "status"}>
      <span>{message}</span>
      <button
        className="toast-close"
        onClick={onDismiss}
        aria-label={`Dismiss ${isError ? "error" : "message"}`}
      >
        ×
      </button>
    </div>
  );
}

// Keep existing sessions when moving from the old app name.
function readSession() {
  try {
    const storedSession =
      localStorage.getItem(SESSION_KEY) ||
      localStorage.getItem(PREVIOUS_SESSION_KEY) ||
      "null";
    const saved = JSON.parse(storedSession);

    if (!saved?.token || !saved?.user) return null;

    localStorage.setItem(SESSION_KEY, JSON.stringify(saved));
    localStorage.removeItem(PREVIOUS_SESSION_KEY);
    return saved;
  } catch {
    return null;
  }
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(readSession);
  const [reports, setReports] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [residentTasks, setResidentTasks] = useState([]);
  const [resources, setResources] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refreshData = useCallback(async () => {
    if (!session?.token) return;
    const isResident = session.user.role === "Resident";
    const isManager = session.user.role === "Manager";
    const [reportResult, taskResult, resourceResult, residentTaskResult] = await Promise.all([
      apiRequest("/reports", { token: session.token }),
      isResident
        ? Promise.resolve({ tasks: [] })
        : apiRequest("/tasks", { token: session.token }),
      apiRequest("/resources", { token: session.token }),
      isManager || isResident
        ? apiRequest("/resident-tasks", { token: session.token })
        : Promise.resolve({ residentTasks: [] }),
    ]);
    setReports(reportResult.reports);
    setTasks(taskResult.tasks);
    setResources(resourceResult.resources);
    setResidentTasks(residentTaskResult.residentTasks);

    if (isManager) {
      const volunteerResult = await apiRequest("/auth/volunteers", {
        token: session.token,
      });
      setVolunteers(volunteerResult.volunteers);
    } else {
      setVolunteers([]);
    }
  }, [session]);

  useEffect(() => {
    if (!session?.token) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    refreshData()
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    // Ignore results if the page unmounts while requests are running.
    return () => {
      active = false;
    };
  }, [refreshData, session?.token]);

  function handleAuth(result) {
    const newSession = { token: result.token, user: result.user };
    localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
    localStorage.removeItem(PREVIOUS_SESSION_KEY);
    setSession(newSession);
    navigate("/", { replace: true });
    setError("");
    setNotice(
      result.managerSetupRequired
        ? "Manager request submitted. The project owner can review it under Manage accounts."
        : `Welcome, ${result.user.name}.`,
    );
  }

  async function handleRoleChange(userId, role) {
    setError("");
    setNotice("");
    try {
      const result = await apiRequest(`/auth/users/${userId}/role`, {
        method: "PATCH",
        body: { role },
        token: session.token,
      });
      if (userId === user.id) {
        const updatedSession = { ...session, user: result.user };
        localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
        setSession(updatedSession);
      }
      setNotice(`${result.user.name}'s role updated to ${result.user.role}.`);
      return result.user;
    } catch (requestError) {
      setError(requestError.message);
      return null;
    }
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(PREVIOUS_SESSION_KEY);
    setSession(null);
    setReports([]);
    setTasks([]);
    setResidentTasks([]);
    setResources([]);
    setVolunteers([]);
    setNotice("");
    setError("");
  }

  async function runMutation(request, successMessage) {
    setError("");
    setNotice("");
    try {
      await request();
      await refreshData();
      setNotice(successMessage);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }

  if (session && ["/login", "/register"].includes(location.pathname)) {
    return <Navigate to="/" replace />;
  }

  if (!session) {
    const AuthScreen = location.pathname === "/register" ? Register : Login;
    return (
      <AuthScreen
        onAuthenticated={handleAuth}
        onChangeMode={() =>
          navigate(location.pathname === "/register" ? "/login" : "/register")
        }
      />
    );
  }

  function navigateTo(page) {
    navigate(page === "dashboard" ? "/" : `/${page}`);
  }

  const { token, user } = session;
  const sendMutation = (path, method, body, successMessage) =>
    runMutation(
      () => apiRequest(path, { method, body, token }),
      successMessage,
    );
  const pageProps = {
    reports,
    tasks,
    residentTasks,
    resources,
    user,
    volunteers,
    onCreateReport: (body) =>
      sendMutation("/reports", "POST", body, "Incident report submitted."),
    onUpdateReport: (id, body) =>
      sendMutation(`/reports/${id}`, "PUT", body, "Incident details updated."),
    onDeleteReport: (id) =>
      sendMutation(`/reports/${id}`, "DELETE", undefined, "Incident report removed."),
    onCreateTask: (body) =>
      sendMutation("/tasks", "POST", body, "Volunteer task created."),
    onUpdateTask: (id, body) =>
      sendMutation(`/tasks/${id}`, "PUT", body, "Task progress updated."),
    onDeleteTask: (id) =>
      sendMutation(`/tasks/${id}`, "DELETE", undefined, "Task removed."),
    onCreateResidentTask: (body) =>
      sendMutation("/resident-tasks", "POST", body, "Help request submitted."),
    onUpdateResidentTask: (id, body) =>
      sendMutation(
        `/resident-tasks/${id}`,
        "PATCH",
        body,
        "Resident request status updated.",
      ),
    onCreateResource: (body) =>
      sendMutation("/resources", "POST", body, "Supply record added."),
    onUpdateResource: (id, body) =>
      sendMutation(`/resources/${id}`, "PUT", body, "Supply count updated."),
    onDeleteResource: (id) =>
      sendMutation(`/resources/${id}`, "DELETE", undefined, "Supply record removed."),
  };
  const roleLabel =
    user.requestedRole === "Manager" && user.role !== "Manager"
      ? "Manager requested"
      : user.role;
  const visibleNavigation = navigationByRole[user.role] || sharedNavigation;

  function navigateTo(page) {
    navigate(page === "dashboard" ? "/" : `/${page}`);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span>
            <strong>Respondly</strong>
            <small>Response operations</small>
          </span>
        </Link>
        <div className="account-area">
          <span className="account-name">{user.name}</span>
          <span className="role-pill">{roleLabel}</span>
          <button className="button button--quiet button--small" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar" aria-label="Main navigation">
          <p className="sidebar-label">Workspace</p>
          <nav className="side-nav">
            {visibleNavigation.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  isActive ? "side-nav-link is-active" : "side-nav-link"
                }
                key={item.id}
                to={item.path}
                end={item.path === "/"}
              >
                <span className="nav-symbol" aria-hidden="true">{item.symbol}</span>
                {item.label}
              </NavLink>
            ))}
            {user.isProjectOwner && (
              <NavLink
                className={({ isActive }) =>
                  isActive ? "side-nav-link is-active" : "side-nav-link"
                }
                to="/accounts"
              >
                <span className="nav-symbol" aria-hidden="true">♙</span>
                Manage accounts
              </NavLink>
            )}
          </nav>
          <div className="sidebar-note">
            <span className="live-dot" aria-hidden="true" />
            Coordination workspace
            <small>Course project · Demo data only</small>
          </div>
        </aside>

        <main className="main-content">
          <div className="safety-banner" role="note">
            <strong>Training project:</strong> This site does not contact emergency
            services. For immediate danger, call your local emergency number.
          </div>
          {error && <Toast type="error" message={error} onDismiss={() => setError("")} />}
          {notice && <Toast type="success" message={notice} onDismiss={() => setNotice("")} />}
          {loading ? (
            <div className="loading-state" role="status">Loading your coordination data…</div>
          ) : (
            <Routes>
              <Route
                path="/"
                element={<Dashboard {...pageProps} onNavigate={navigateTo} />}
              />
              <Route path="/reports" element={<Reports {...pageProps} />} />
              <Route
                path="/tasks"
                element={
                  <Navigate
                    to={user.role === "Manager" ? "/manager-tasks" : "/volunteer-tasks"}
                    replace
                  />
                }
              />
              <Route
                path="/manager-tasks"
                element={
                  user.role === "Manager"
                    ? <Tasks {...pageProps} sectionMode="manager" />
                    : <Navigate to="/" replace />
                }
              />
              <Route
                path="/volunteer-tasks"
                element={
                  user.role === "Volunteer"
                    ? <Tasks {...pageProps} sectionMode="volunteer" />
                    : <Navigate to="/" replace />
                }
              />
              <Route
                path="/resident-tasks"
                element={
                  user.role === "Resident" || user.role === "Manager"
                    ? <ResidentTasks {...pageProps} />
                    : <Navigate to="/" replace />
                }
              />
              <Route
                path="/resources"
                element={
                  user.role === "Manager"
                    ? <Resources {...pageProps} />
                    : <Navigate to="/" replace />
                }
              />
              <Route
                path="/accounts"
                element={
                  user.isProjectOwner
                    ? <AccountManagement token={token} onRoleChange={handleRoleChange} />
                    : <Navigate to="/" replace />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
          <footer className="page-footer">
            Harshan Gidda &amp; DJ Paul · CPRO 2101 Final Project
          </footer>
        </main>
      </div>
    </div>
  );
}
