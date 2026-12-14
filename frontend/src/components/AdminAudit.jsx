import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function AdminAudit() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    try {
      const { data } = await api.get('/audit');
      setLogs(data);
      setError('');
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

  return (
    <section className="card">
      {error && <p className="error-banner" role="alert">{error}</p>}
      <div className="panel-heading">
        <div>
          <span className="micro-label">EVENT LOG / LAST 200 EVENTS</span>
          <h2>Audit trail</h2>
          <p>Assignments, final submissions, integrity checks, and blocked edits. Nothing sneaks past the log.</p>
        </div>
        <div className="heading-side">
          {refreshing && <span className="refreshing">SYNCING</span>}
          <button type="button" className="secondary button-small" onClick={load} disabled={refreshing}>Refresh</button>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Timestamp</th><th>Event</th><th>Actor</th><th>Details</th></tr></thead>
          <tbody>
            {logs.length === 0 && <tr><td className="table-empty" colSpan="4">{refreshing ? 'Loading the event stream...' : 'No events recorded. A very quiet system.'}</td></tr>}
            {logs.map((log) => (
              <tr key={log._id}>
                <td><span className="table-primary">{new Date(log.createdAt).toLocaleDateString()}</span><span className="table-secondary">{new Date(log.createdAt).toLocaleTimeString()}</span></td>
                <td><span className="badge neutral">{log.action.replaceAll('_', ' ')}</span></td>
                <td><span className="table-primary">{log.user?.name || 'System'}</span><span className="table-secondary">{log.role || 'SYSTEM'}</span></td>
                <td>{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
