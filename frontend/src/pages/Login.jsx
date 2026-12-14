import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'ADMIN' ? '/admin' : '/evaluator');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="card auth-card">
        <span className="eyebrow">SECURE ACCESS / 01</span>
        <h1>Good to see you<br />back.</h1>
        <p>Sign in to pick up where the evidence left off.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" type="email" autoComplete="email" placeholder="you@organization.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="error-banner" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Authenticating...' : 'Enter workspace'} <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-footer">New to the system? <Link to="/register">Create an account</Link></p>
      </section>
      <aside className="auth-aside">
        <div className="aside-orb" />
        <div className="aside-content">
          <span className="eyebrow">EVALUATION // CONTROL PLANE</span>
          <h2>Make the call.<br />Keep the proof.</h2>
          <p>One place to assign, assess, and seal the work. Less spreadsheet archaeology, more signal.</p>
        </div>
        <div className="aside-footer">Immutable by design <span>·</span> Human by choice</div>
      </aside>
    </div>
  );
}
