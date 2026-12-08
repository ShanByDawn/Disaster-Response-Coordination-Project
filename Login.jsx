import { useState } from "react";
import { apiRequest } from "./api.js";

export default function Login({ onAuthenticated, onChangeMode }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      // Get the email and password from the form.
      const credentials = Object.fromEntries(new FormData(event.currentTarget));
      onAuthenticated(await apiRequest("/auth/login", {
        method: "POST",
        body: credentials,
      }));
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
          <p className="eyebrow">Community response platform</p>
          <h1>Every response<br />starts together.</h1>
          <p>Bring incident reports, volunteer assignments, and essential supplies into one clear workspace.</p>
        </div>
        <div className="auth-aside-footer">Prepared together · Respondly</div>
      </section>
      <section className="auth-content">
        <form className="auth-card" onSubmit={submit}>
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to Respondly</h2>
          <p className="auth-subtitle">Access your community response workspace.</p>
          {error && <div className="form-alert" role="alert">{error}</div>}
          <label className="field">
            <span>Email address</span>
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label className="field">
            <span>Password</span>
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button className="button button--full" type="submit" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
          <p className="auth-switch">New to the project? <button type="button" onClick={onChangeMode}>Create an account</button></p>
          <p className="auth-disclaimer">Demo application only. It is not connected to emergency services.</p>
        </form>
      </section>
    </main>
  );
}
