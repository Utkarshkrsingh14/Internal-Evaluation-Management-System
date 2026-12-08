import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function EvaluatorDashboard() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/submissions').then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  const pending = items.filter((i) => i.status === 'PENDING').length;

  return (
    <div>
      <h2>My Assigned Submissions</h2>
      <p>{pending} pending · {items.length - pending} completed (final)</p>
      {error && <p className="error">{error}</p>}
      <div className="card">
        <table>
          <thead>
            <tr><th>Title</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {items.length === 0 && <tr><td colSpan="3">Nothing assigned yet.</td></tr>}
            {items.map((s) => (
              <tr key={s._id}>
                <td>{s.title}</td>
                <td>
                  <span className={`badge ${s.status === 'PENDING' ? 'pending' : 'final'}`}>
                    {s.status === 'PENDING' ? 'Pending' : '🔒 Final'}
                  </span>
                </td>
                <td>
                  <Link to={`/evaluator/evaluate/${s._id}`}>
                    {s.status === 'PENDING' ? 'Evaluate' : 'View'}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}