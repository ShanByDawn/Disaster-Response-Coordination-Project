import { useState } from "react";

const incidentTypes = ["Wildfire", "Flood", "Storm", "Earthquake", "Other"];
const priorities = ["Low", "Medium", "High"];
const statuses = ["Pending", "In Progress", "Resolved"];
const reportFilterOptions = [
  { name: "type", label: "Filter by type", all: "All types", options: incidentTypes },
  { name: "status", label: "Filter by status", all: "All statuses", options: statuses },
  { name: "severity", label: "Filter by priority", all: "All priorities", options: priorities },
];

function IncidentForm({ onSubmit }) {
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const report = Object.fromEntries(new FormData(form));
    if (await onSubmit(report)) form.reset();
  }

  return (
    <form className="form-card report-form" onSubmit={submit}>
      <div className="form-card-heading">
        <span className="form-icon" aria-hidden="true">＋</span>
        <div><h2>Submit a report</h2><p>Share a clear description so the team can follow up.</p></div>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Short title <b aria-hidden="true">*</b></span>
          <input name="title" required maxLength={100} placeholder="e.g. Water on the east road" />
        </label>
        <label className="field">
          <span>Incident type <b aria-hidden="true">*</b></span>
          <select name="disasterType" defaultValue="Flood">
            {incidentTypes.map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Location <b aria-hidden="true">*</b></span>
          <input name="location" required maxLength={120} placeholder="Street, neighborhood, or landmark" />
        </label>
        <label className="field">
          <span>Priority <b aria-hidden="true">*</b></span>
          <select name="severity" defaultValue="Medium">
            {priorities.map((priority) => <option key={priority}>{priority}</option>)}
          </select>
        </label>
        <label className="field field--wide">
          <span>What happened? <b aria-hidden="true">*</b></span>
          <textarea name="description" required minLength={8} maxLength={1000} rows="3" placeholder="Include useful details and any immediate needs." />
          <small className="field-hint">Do not include sensitive personal information.</small>
        </label>
      </div>
      <div className="form-actions"><button className="button" type="submit">Submit incident report</button></div>
    </form>
  );
}

export default function Reports({ reports, user, onCreateReport, onUpdateReport, onDeleteReport }) {
  const [filters, setFilters] = useState({
    query: "",
    type: "All types",
    status: "All statuses",
    severity: "All priorities",
  });
  const isManager = user.role === "Manager";

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  const visibleReports = reports.filter((report) => {
    const text = `${report.title} ${report.location} ${report.description}`.toLowerCase();
    return (
      (!filters.query || text.includes(filters.query.toLowerCase())) &&
      (filters.type === "All types" || report.disasterType === filters.type) &&
      (filters.status === "All statuses" || report.status === filters.status) &&
      (filters.severity === "All priorities" || report.severity === filters.severity)
    );
  });

  return (
    <section>
      <div className="page-intro">
        <div>
          <p className="eyebrow">Incident management</p>
          <h1>Incident reports</h1>
          <p className="intro-copy">Report an issue or search current community activity.</p>
        </div>
        <span className="count-badge">{reports.length} total</span>
      </div>

      <IncidentForm onSubmit={onCreateReport} />

      <section className="panel records-panel">
        <div className="records-heading">
          <div><h2>All reports</h2><p>{visibleReports.length} results shown</p></div>
          <label className="search-field">
            <span className="sr-only">Search reports</span>
            <span aria-hidden="true">⌕</span>
            <input name="query" value={filters.query} onChange={updateFilter} placeholder="Search reports" />
          </label>
        </div>
        <div className="filter-row">
          {reportFilterOptions.map(({ name, label, all, options }) => (
            <label className="filter-select" key={name}>
              <span className="sr-only">{label}</span>
              <select name={name} value={filters[name]} onChange={updateFilter}>
                <option>{all}</option>
                {options.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
          ))}
        </div>
        {visibleReports.length === 0 ? (
          <div className="empty-state empty-state--inline">
            <span className="empty-symbol" aria-hidden="true">⌕</span>
            <strong>No matching reports</strong>
            <span>Try changing a filter, or submit a new report above.</span>
          </div>
        ) : (
          <div className="report-list">
            {visibleReports.map((report) => (
              <article className="report-card" key={report._id}>
                <div className={`severity-mark severity-mark--${report.severity.toLowerCase()}`} aria-hidden="true" />
                <div className="report-card-main">
                  <div className="report-title-row">
                    <h3>{report.title}</h3>
                    <span className={`priority-tag priority-tag--${report.severity.toLowerCase()}`}>{report.severity} priority</span>
                  </div>
                  <p className="report-description">{report.description}</p>
                  <div className="report-meta">
                    <span><span aria-hidden="true">⌖</span> {report.location}</span>
                    <span>{report.disasterType}</span>
                    <span>Reported {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(report.createdAt))}</span>
                  </div>
                </div>
                <div className="report-actions">
                  {isManager ? (
                    <>
                      <label className="sr-only" htmlFor={`status-${report._id}`}>Update status for {report.title}</label>
                      <select id={`status-${report._id}`} className="compact-select" value={report.status} onChange={(event) => onUpdateReport(report._id, { status: event.target.value })}>
                        {statuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                      <button className="button button--danger-quiet button--small" onClick={() => onDeleteReport(report._id)}>Remove</button>
                    </>
                  ) : (
                    <span className={`status-tag status-tag--${report.status.toLowerCase().replace(" ", "-")}`}>{report.status}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
