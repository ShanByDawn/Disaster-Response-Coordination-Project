import { useEffect, useState } from "react";
import { apiRequest } from "./api.js";

export default function AccountManagement({ token, onRoleChange }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/auth/users", { token })
      .then((result) => {
        if (active) setAccounts(result.users);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function updateRole(account, role) {
    setUpdatingId(account.id);
    try {
      const updatedUser = await onRoleChange(account.id, role);
      if (updatedUser) {
        setAccounts((current) =>
          current.map((item) =>
            item.id === account.id
              ? { ...item, role: updatedUser.role, requestedRole: null }
              : item,
          ),
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section>
      <div className="page-intro">
        <div>
          <p className="eyebrow">Project owner</p>
          <h1>Manage accounts</h1>
          <p className="intro-copy">
            Review Manager requests and assign account roles.
          </p>
        </div>
        <span className="count-badge">{accounts.length} accounts</span>
      </div>

      {error && <div className="form-alert" role="alert">{error}</div>}
      <section className="panel account-list" aria-label="Registered accounts">
        {loading ? (
          <div className="loading-state" role="status">Loading accounts…</div>
        ) : accounts.length === 0 ? (
          <div className="empty-state empty-state--inline">
            <strong>No accounts yet</strong>
            <span>New registrations will appear here.</span>
          </div>
        ) : (
          accounts.map((account) => (
            <article className="account-card" key={account.id}>
              <div className="account-card-info">
                <strong>{account.name}</strong>
                <span>{account.email}</span>
                {account.requestedRole === "Manager" && account.role !== "Manager" && (
                  <small className="account-request">Requested Manager access</small>
                )}
              </div>
              <label className="account-role">
                <span className="sr-only">Role for {account.name}</span>
                <select
                  className="compact-select"
                  value={account.role}
                  disabled={updatingId === account.id}
                  onChange={(event) => updateRole(account, event.target.value)}
                >
                  <option value="Resident">Resident</option>
                  <option value="Volunteer">Volunteer</option>
                  <option value="Manager">Manager</option>
                </select>
              </label>
            </article>
          ))
        )}
      </section>
    </section>
  );
}
