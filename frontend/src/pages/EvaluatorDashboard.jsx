import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function EvaluatorDashboard() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = async () => {
    setRefreshing(true);
    try {
      const { data } = await api.get('/submissions');
      setItems(data);
      setError('');
      setLastUpdated(new Date());
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  const pending = items.filter((item) => item.status === 'PENDING').length;
  const completed = items.length - pending;
  const completionRate = items.length ? Math.round((completed / items.length) * 100) : 0;

  return (
    <div>
      <header className="page-heading">
        <div>
          <span className="eyebrow">EVALUATOR / YOUR QUEUE</span>
          <h1>Good work, in progress.</h1>
          <p>Pick up an assignment, make a considered call, and leave the evidence cleaner than you found it.</p>
        </div>
        <div className="heading-side">
          <span className="live-indicator"><i className="live-dot" /> QUEUE SYNC</span>
        </div>
      </header>

      <div className="stat-grid">
        <article className="stat-card">
          <span className="micro-label">OPEN ASSIGNMENTS</span>
          <strong>{pending.toString().padStart(2, '0')}</strong>
          <p>Waiting for your expert eye</p>
        </article>
        <article className="stat-card">
          <span className="micro-label">FINALIZED</span>
          <strong>{completed.toString().padStart(2, '0')}</strong>
          <p>Signed, sealed, and staying that way</p>
        </article>
        <article className="stat-card">
          <span className="micro-label">QUEUE PROGRESS</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10 }}>
            <span className="score-ring">{completionRate}%</span>
            <p style={{ margin: 0 }}>Progress is a direction, not a personality.</p>
          </div>
        </article>
      </div>

      {error && <p className="error-banner" role="alert">{error}</p>}

      <section className="card">
        <div className="panel-heading">
          <div>
            <span className="micro-label">ASSIGNMENT STREAM</span>
            <h2>My submissions</h2>
            <p>Your queue refreshes automatically every 30 seconds.</p>
          </div>
          <div className="heading-side">
            {refreshing ? <span className="refreshing">SYNCING</span> : lastUpdated && <span className="subtle-copy">Updated {lastUpdated.toLocaleTimeString()}</span>}
            <button type="button" className="secondary button-small" onClick={load} disabled={refreshing}>Refresh</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Submission</th><th>Status</th><th>Next step</th></tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr><td className="table-empty" colSpan="3">{refreshing ? 'Checking your queue...' : 'No assignments yet. The calm before the rubric.'}</td></tr>
              )}
              {items.map((submission) => (
                <tr key={submission._id}>
                  <td><span className="table-primary">{submission.title}</span></td>
                  <td>
                    <span className={`badge ${submission.status === 'PENDING' ? 'pending' : 'final'}`}>
                      <i className="badge-dot" />{submission.status === 'PENDING' ? 'PENDING REVIEW' : 'FINAL'}
                    </span>
                  </td>
                  <td>
                    <Link className="button secondary button-small" to={`/evaluator/evaluate/${submission._id}`}>
                      {submission.status === 'PENDING' ? 'Open evaluation →' : 'View record →'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
