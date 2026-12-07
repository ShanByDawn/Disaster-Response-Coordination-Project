import { useState } from "react";
import { apiRequest } from "./api.js";

export default function Register({ onAuthenticated, onChangeMode }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Resident",
    managerRegistrationCode: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const session = await apiRequest("/auth/register", {
        method: "POST",
        body: form,
      });
      onAuthenticated(session);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <div className="auth-brand"><span className="brand-mark">R</span><strong>Respondly</strong></div>
        <div className="auth-message">
          <p className="eyebrow">A stronger community network</p>
          <h1>Make local help<br />easier to organize.</h1>
          <p>Create an account to share incident information and connect with your response team.</p>
        </div>
        <div className="auth-aside-footer">Prepared together · Respondly</div>
      </section>
      <section className="auth-content">
        <form className="auth-card" onSubmit={submit}>
          <p className="eyebrow">Get started</p>
          <h2>Create your account</h2>
          <p className="auth-subtitle">Choose an account type. Manager registration requires an approved email and a code from the project owner.</p>
          {error && <div className="form-alert" role="alert">{error}</div>}
          <label className="field">
            <span>Full name</span>
            <input name="name" autoComplete="name" value={form.name} onChange={updateField} required minLength={2} maxLength={80} />
          </label>
          <label className="field">
            <span>Email address</span>
            <input name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} required />
          </label>
          <label className="field">
            <span>Account type</span>
            <select name="role" value={form.role} onChange={updateField}>
              <option value="Resident">Resident</option>
              <option value="Volunteer">Volunteer</option>
              <option value="Manager">Manager</option>
            </select>
          </label>
          {form.role === "Manager" && (
            <label className="field">
              <span>Manager registration code</span>
              <input
                name="managerRegistrationCode"
                type="password"
                autoComplete="off"
                value={form.managerRegistrationCode}
                onChange={updateField}
                required
              />
              <small className="field-hint">Use the code provided by the project owner.</small>
            </label>
          )}
          <label className="field">
            <span>Password</span>
            <input name="password" type="password" autoComplete="new-password" value={form.password} onChange={updateField} required minLength={8} />
            <small className="field-hint">Use at least 8 characters.</small>
          </label>
          <button className="button button--full" disabled={submitting}>{submitting ? "Creating account…" : "Create account"}</button>
          <p className="auth-switch">Already registered? <button type="button" onClick={onChangeMode}>Sign in</button></p>
          <p className="auth-disclaimer">Demo application only. It is not connected to emergency services.</p>
        </form>
      </section>
    </main>
  );
}
