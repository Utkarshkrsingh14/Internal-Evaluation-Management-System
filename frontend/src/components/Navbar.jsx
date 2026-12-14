import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link className="brand" to="/">
          <span className="brand-mark">IE</span>
          <span className="brand-copy">
            INTERNAL EVALUATION
            <small>management console</small>
          </span>
        </Link>
        <div className="nav-system">
          <span className="live-indicator"><i className="live-dot" /> LIVE</span>
          <span>SYS.TIME</span>
          <time className="nav-clock">{time.toLocaleTimeString([], { hour12: false })}</time>
        </div>
      {user && (
          <div className="nav-user">
            <div className="user-chip">
              <span className="user-avatar">{user.name?.slice(0, 1).toUpperCase()}</span>
              <span className="user-meta">
                <strong>{user.name}</strong>
                <small>{user.role === 'ADMIN' ? 'SYSTEM ADMIN' : 'EVALUATOR'}</small>
              </span>
            </div>
            <button className="secondary button-small" onClick={() => { logout(); navigate('/login'); }}>
              Sign out
            </button>
          </div>
      )}
      {!user && (
          <div className="nav-user">
            <Link className="button secondary button-small" to="/login">Sign in</Link>
            <Link className="button button-small" to="/register">Get started</Link>
          </div>
        )}
      </div>
    </header>
  );
}