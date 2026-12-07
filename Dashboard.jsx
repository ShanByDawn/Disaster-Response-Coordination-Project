const formatDate = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function Metric({ label, value, detail, symbol, tone }) {
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <div className="metric-top">
        <p>{label}</p>
        <span className="metric-symbol" aria-hidden="true">{symbol}</span>
      </div>
      <strong className="metric-value">{value}</strong>
      <span className="metric-detail">{detail}</span>
    </article>
  );
}

export default function Dashboard({
  reports,
  tasks,
  residentTasks,
  resources,
  user,
  onNavigate,
  onRequestManagerAccess,
  requestingManagerAccess,
}) {
  // Active totals exclude resolved incidents and completed tasks.
  const activeReports = reports.filter((report) => report.status !== "Resolved");
  const urgentReports = activeReports.filter((report) => report.severity === "High").length;
  const openTasks = tasks.filter((task) => task.progress !== "Completed").length;
  const openResidentTasks = residentTasks.filter((task) => task.status !== "Resolved").length;
  const supplyUnits = resources.reduce((total, resource) => total + resource.quantity, 0);
  const taskMetric = user.role === "Resident"
    ? {
        label: "Open help requests",
        value: openResidentTasks,
        detail: `${residentTasks.length} requests submitted`,
        symbol: "＋",
        tone: "gold",
      }
    : {
        label: "Open volunteer tasks",
        value: openTasks,
        detail: `${tasks.length - openTasks} completed`,
        symbol: "▤",
        tone: "gold",
      };
  const metrics = [
    { label: "Active incidents", value: activeReports.length, detail: `${urgentReports} marked high priority`, symbol: "◎", tone: "coral" },
    taskMetric,
    { label: "Supply units tracked", value: supplyUnits.toLocaleString(), detail: `${resources.length} inventory records`, symbol: "▦", tone: "blue" },
    { label: "Reports received", value: reports.length, detail: "Across all incident types", symbol: "↗", tone: "green" },
  ];

  // The feed shows only the four newest reports.
  const recentReports = [...reports]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);
  const quickLinks = user.role === "Manager"
    ? [
        { page: "tasks", icon: "▤", title: "Volunteer tasks", detail: "Review assignments and progress" },
        { page: "resident-tasks", icon: "＋", title: "Resident tasks", detail: "Review resident help requests" },
        { page: "resources", icon: "▦", tone: "gold", title: "Supply inventory", detail: "Check tracked community supplies" },
      ]
    : user.role === "Volunteer"
      ? [
          { page: "tasks", icon: "▤", title: "Volunteer tasks", detail: "Review your assignments and progress" },
        ]
      : [
          { page: "resident-tasks", icon: "＋", title: "Resident tasks", detail: "Ask for help and track your requests" },
          { page: "reports", icon: "◎", title: "Incident reports", detail: "Report a community problem" },
        ];

  return (
    <section>
      <div className="page-intro dashboard-intro">
        <div>
          <p className="eyebrow">Operations overview</p>
          <h1>Good day, {user.name.split(" ")[0]}</h1>
          <p className="intro-copy">
            A quick view of active community reports, volunteer work, and available supplies.
          </p>
        </div>
        <button className="button" onClick={() => onNavigate("reports")}>
          <span aria-hidden="true">＋</span> Report an incident
        </button>
      </div>

      <div className="metric-grid">
        {metrics.map((metric) => <Metric key={metric.label} {...metric} />)}
      </div>

      <div className="dashboard-lower">
        <section className="panel recent-panel">
          <div className="panel-heading-row">
            <div>
              <p className="eyebrow">Latest activity</p>
              <h2>Recent incident reports</h2>
            </div>
            <button className="text-button" onClick={() => onNavigate("reports")}>
              View all <span aria-hidden="true">→</span>
            </button>
          </div>

          {recentReports.length === 0 ? (
            <div className="empty-state">
              <span className="empty-symbol" aria-hidden="true">◎</span>
              <strong>No incidents reported yet</strong>
              <span>New reports will appear here for the team to review.</span>
            </div>
          ) : (
            <ul className="incident-feed">
              {recentReports.map((report) => (
                <li className="incident-feed-item" key={report._id}>
                  <span
                    className={`severity-mark severity-mark--${report.severity.toLowerCase()}`}
                    aria-label={`${report.severity} priority`}
                  />
                  <div className="feed-copy">
                    <strong>{report.title}</strong>
                    <span>{report.location} · {report.disasterType}</span>
                  </div>
                  <div className="feed-meta">
                    <span className={`status-tag status-tag--${report.status.toLowerCase().replace(" ", "-")}`}>
                      {report.status}
                    </span>
                    <time dateTime={report.createdAt}>
                      {formatDate.format(new Date(report.createdAt))}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="panel response-panel">
          <p className="eyebrow">Quick access</p>
          <h2>Keep things moving</h2>
          <p className="muted-copy">Use the shared workspace to keep response details in one place.</p>

          {user.role === "Resident" && user.managerRequestStatus === "Pending" && (
            <p className="muted-copy" role="status">
              Your Manager access request is pending approval by an existing Manager.
            </p>
          )}
          {user.role === "Resident" && user.managerRequestStatus !== "Pending" && (
            <div className="manager-access-request">
              <p className="muted-copy">
                {user.managerRequestStatus === "Rejected"
                  ? "Your previous Manager access request was not approved. You can submit another request."
                  : "Already have a Resident account? Request Manager access here; an existing Manager must approve it."}
              </p>
              <button
                className="button button--small"
                disabled={requestingManagerAccess}
                onClick={onRequestManagerAccess}
              >
                {requestingManagerAccess
                  ? "Submitting…"
                  : user.managerRequestStatus === "Rejected"
                    ? "Request again"
                    : "Request Manager access"}
              </button>
            </div>
          )}

          {quickLinks.map((link) => (
            <button className="quick-link" key={link.page} onClick={() => onNavigate(link.page)}>
              <span className={`quick-link-icon${link.tone ? ` quick-link-icon--${link.tone}` : ""}`} aria-hidden="true">
                {link.icon}
              </span>
              <span><strong>{link.title}</strong><small>{link.detail}</small></span>
              <span className="quick-arrow" aria-hidden="true">→</span>
            </button>
          ))}

          <div className="profile-summary">
            <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
            <span><strong>{user.name}</strong><small>Signed in as {user.role.toLowerCase()}</small></span>
          </div>
        </aside>
      </div>
    </section>
  );
}
