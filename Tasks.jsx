import { useState } from "react";
import { Link } from "react-router-dom";

const progressOptions = ["Pending", "In Progress", "Completed"];

function NewTaskForm({ reports, volunteers, onCreate }) {
  const [form, setForm] = useState({
    taskName: "",
    description: "",
    reportId: "",
    assignedVolunteer: "",
  });

  async function submit(event) {
    event.preventDefault();
    const success = await onCreate(form);
    if (success) {
      setForm({ taskName: "", description: "", reportId: "", assignedVolunteer: "" });
    }
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-card-heading">
        <span className="form-icon form-icon--gold" aria-hidden="true">▤</span>
        <div><h2>Create a volunteer task</h2><p>Connect an assignment to an incident report.</p></div>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Task name <b aria-hidden="true">*</b></span>
          <input value={form.taskName} onChange={(event) => setForm({ ...form, taskName: event.target.value })} required maxLength={100} placeholder="e.g. Deliver water to collection point" />
        </label>
        <label className="field">
          <span>Related incident <b aria-hidden="true">*</b></span>
          <select value={form.reportId} onChange={(event) => setForm({ ...form, reportId: event.target.value })} required>
            <option value="">Select a report</option>
            {reports.map((report) => <option value={report._id} key={report._id}>{report.title} · {report.location}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Assign volunteer</span>
          <select value={form.assignedVolunteer} onChange={(event) => setForm({ ...form, assignedVolunteer: event.target.value })}>
            <option value="">Leave unassigned</option>
            {volunteers.map((volunteer) => <option value={volunteer.id} key={volunteer.id}>{volunteer.name}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Instructions <b aria-hidden="true">*</b></span>
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required minLength={5} maxLength={500} rows="2" placeholder="Add brief, clear instructions." />
        </label>
      </div>
      {reports.length === 0 && <p className="inline-hint">Submit an <Link to="/reports">incident report</Link> before creating a related task.</p>}
      {volunteers.length === 0 && <p className="inline-hint">No volunteer accounts are registered yet. You can create this task unassigned.</p>}
      <div className="form-actions"><button className="button" disabled={reports.length === 0}>Create task</button></div>
    </form>
  );
}

function taskReport(task) {
  return typeof task.reportId === "object" ? task.reportId : null;
}

export default function Tasks({
  tasks,
  reports,
  volunteers,
  user,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  sectionMode,
}) {
  const isManager = user.role === "Manager";
  const isVolunteerSection = sectionMode === "volunteer";
  const visibleTasks = [...tasks].sort((a, b) => {
    const order = { "In Progress": 0, Pending: 1, Completed: 2 };
    return order[a.progress] - order[b.progress] || new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <section>
      <div className="page-intro">
        <div>
          <p className="eyebrow">On-the-ground coordination</p>
          <h1>{isVolunteerSection ? "My volunteer tasks" : "Manage volunteer tasks"}</h1>
          <p className="intro-copy">
            {isVolunteerSection
              ? "Review your assignments and keep their progress up to date."
              : "Create assignments and manage response work across the volunteer team."}
          </p>
        </div>
        <span className="count-badge">{tasks.length} assignments</span>
      </div>

      {isManager && <NewTaskForm reports={reports} volunteers={volunteers} onCreate={onCreateTask} />}

      <section className="panel records-panel">
        <div className="records-heading">
          <div><h2>Task board</h2><p>{user.role === "Volunteer" ? "Update progress on tasks assigned to you." : "Current assignments and progress."}</p></div>
          <div className="task-legend"><span><i className="legend-dot legend-dot--active" />Active</span><span><i className="legend-dot legend-dot--done" />Complete</span></div>
        </div>
        {visibleTasks.length === 0 ? (
          <div className="empty-state empty-state--inline">
            <span className="empty-symbol" aria-hidden="true">▤</span>
            <strong>{isManager ? "No tasks have been created" : "No tasks assigned yet"}</strong>
            <span>{isManager ? "Create an assignment above to get started." : "Your assignments will appear here once a manager assigns them."}</span>
          </div>
        ) : (
          <div className="task-list">
            {visibleTasks.map((task) => {
              const linkedReport = taskReport(task);
              const assignee = typeof task.assignedVolunteer === "object" ? task.assignedVolunteer : null;
              const isAssignedVolunteer = user.role === "Volunteer" &&
                String(task.assignedVolunteer?._id || task.assignedVolunteer || "") === String(user.id || user._id);
              const canUpdate = isManager || isAssignedVolunteer;
              return (
                <article className="task-card" key={task._id}>
                  <div className="task-card-top">
                    <div className="task-card-title">
                      <span className="task-checkbox" aria-hidden="true">{task.progress === "Completed" ? "✓" : " "}</span>
                      <div><h3>{task.taskName}</h3><span className={`status-tag status-tag--${task.progress.toLowerCase().replace(" ", "-")}`}>{task.progress}</span></div>
                    </div>
                    {canUpdate ? (
                        <div className="task-card-actions">
                          {isManager && (
                            <label className="task-assignment">
                              <span className="sr-only">Assign volunteer to {task.taskName}</span>
                              <select
                                value={task.assignedVolunteer?._id || task.assignedVolunteer || ""}
                                onChange={(event) =>
                                  onUpdateTask(task._id, {
                                    assignedVolunteer: event.target.value,
                                  })
                                }
                              >
                                <option value="">No volunteer assigned</option>
                                {volunteers.map((volunteer) => (
                                  <option value={volunteer.id} key={volunteer.id}>
                                    {volunteer.name}
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                          <label className="task-progress">
                            <span className="sr-only">Update progress for {task.taskName}</span>
                            <select value={task.progress} onChange={(event) => onUpdateTask(task._id, { progress: event.target.value })}>
                              {progressOptions.map((option) => <option key={option}>{option}</option>)}
                            </select>
                          </label>
                        </div>
                    ) : (
                      <span className="task-assignee">{assignee ? `Assigned to ${assignee.name}` : "Unassigned"}</span>
                    )}
                  </div>
                  <p className="task-description">{task.description}</p>
                  <div className="task-card-footer">
                    <span className="linked-report"><span aria-hidden="true">◎</span> {linkedReport?.title || "Linked incident"}</span>
                    <span className="task-assignee">{assignee ? `Volunteer: ${assignee.name}` : "No volunteer assigned"}</span>
                    {isManager && <button className="text-button text-button--danger" onClick={() => onDeleteTask(task._id)}>Remove</button>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
