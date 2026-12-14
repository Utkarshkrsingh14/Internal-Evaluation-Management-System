import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'EVALUATOR', adminCode: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await register(form);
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
        <span className="eyebrow">NEW IDENTITY / 02</span>
        <h1>Join the<br />signal.</h1>
        <p>Set up your account. The rubric can wait two minutes.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="register-name">Full name</label>
          <input id="register-name" name="name" autoComplete="name" placeholder="How should we address you?" value={form.name} onChange={update} required />
          <label htmlFor="register-email">Email address</label>
          <input id="register-email" name="email" type="email" autoComplete="email" placeholder="you@organization.com" value={form.email} onChange={update} required />
          <label htmlFor="register-password">Password</label>
          <input id="register-password" name="password" type="password" autoComplete="new-password" minLength="6" placeholder="At least 6 characters" value={form.password} onChange={update} required />
          <label htmlFor="register-role">Workspace role</label>
          <select id="register-role" name="role" value={form.role} onChange={update}>
            <option value="EVALUATOR">Evaluator</option>
            <option value="ADMIN">Administrator</option>
          </select>
          {form.role === 'ADMIN' && (
            <>
              <label htmlFor="register-code">Admin access code</label>
              <input id="register-code" name="adminCode" autoComplete="off" placeholder="Provided by your system owner" value={form.adminCode} onChange={update} required />
            </>
          )}
          {error && <p className="error-banner" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Creating identity...' : 'Create account'} <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-footer">Already have access? <Link to="/login">Sign in</Link></p>
      </section>
      <aside className="auth-aside">
        <div className="aside-orb" />
        <div className="aside-content">
          <span className="eyebrow">A CLEAN AUDIT TRAIL</span>
          <h2>Every score has a story.</h2>
          <p>Assignments stay visible, decisions stay attributable, and a submitted evaluation stays exactly where it belongs: final.</p>
        </div>
        <div className="aside-footer">Traceable actions <span>·</span> Tamper-evident records</div>
      </aside>
    </div>
  );
}
