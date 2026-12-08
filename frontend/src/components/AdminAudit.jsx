import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function AdminAudit() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/audit').then((r) => setLogs(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <div className="card">
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Time</th><th>Action</th><th>User</th><th>Details</th></tr></thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l._id}>
              <td>{new Date(l.createdAt).toLocaleString()}</td>
              <td>{l.action}</td>
              <td>{l.user?.name} ({l.role})</td>
              <td>{l.details}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}