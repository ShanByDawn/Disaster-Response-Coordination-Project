import { useState } from "react";

const requestDate = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

export default function ManagerRequests({
  managerRequests,
  onReviewManagerRequest,
}) {
  const [reviewingId, setReviewingId] = useState("");

  async function reviewRequest(id, action) {
    setReviewingId(id);
    await onReviewManagerRequest(id, action);
    setReviewingId("");
  }

  return (
    <section>
      <div className="page-intro">
        <div>
          <p className="eyebrow">Account access</p>
          <h1>Manager requests</h1>
          <p className="intro-copy">
            Review Manager access requests. Approved accounts gain access to
            task and supply management.
          </p>
        </div>
        <span className="count-badge">
          {managerRequests.length} pending
        </span>
      </div>

      <section className="panel records-panel">
        <div className="records-heading">
          <div>
            <h2>Pending requests</h2>
            <p>Only existing Managers can approve access.</p>
          </div>
        </div>
        {managerRequests.length === 0 ? (
          <div className="empty-state empty-state--inline">
            <span className="empty-symbol" aria-hidden="true">✓</span>
            <strong>No Manager requests to review</strong>
            <span>New requests will appear here.</span>
          </div>
        ) : (
          <div className="manager-request-list">
            {managerRequests.map((request) => (
              <article className="manager-request-row" key={request.id}>
                <div className="manager-request-copy">
                  <strong>{request.name}</strong>
                  <span>{request.email}</span>
                  <small>
                    Requested{" "}
                    {requestDate.format(new Date(request.createdAt))}
                  </small>
                </div>
                <div className="manager-request-actions">
                  <button
                    className="button button--small"
                    disabled={Boolean(reviewingId)}
                    onClick={() => reviewRequest(request.id, "approve")}
                  >
                    {reviewingId === request.id ? "Saving…" : "Approve"}
                  </button>
                  <button
                    className="button button--small button--danger-quiet"
                    disabled={Boolean(reviewingId)}
                    onClick={() => reviewRequest(request.id, "reject")}
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
