import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function AdminAssignments() {
  const [evaluators, setEvaluators] = useState([]);
  const [subs, setSubs] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '' });
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [ev, sb] = await Promise.all([api.get('/users/evaluators'), api.get('/submissions')]);
      setEvaluators(ev.data);
      setSubs(sb.data);
    } catch (e) {
      setError(errMsg(e));
    }
  };

  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/submissions', form);
      setForm({ title: '', description: '', assignedTo: '' });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const reassign = async (id, assignedTo) => {
    setError('');
    try {
      await api.patch(`/submissions/${id}/assign`, { assignedTo });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div>
      <form className="card" onSubmit={create}>
        <h3>Create & Assign Submission</h3>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} required>
          <option value="">Select evaluator</option>
          {evaluators.map((ev) => <option key={ev._id} value={ev._id}>{ev.name} ({ev.email})</option>)}
        </select>
        <button type="submit">Create</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="card">
        <h3>All Submissions</h3>
        <table>
          <thead><tr><th>Title</th><th>Assigned To</th><th>Status</th><th>Reassign</th></tr></thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s._id}>
                <td>{s.title}</td>
                <td>{s.assignedTo?.name}</td>
                <td>
                  <span className={`badge ${s.status === 'PENDING' ? 'pending' : 'final'}`}>
                    {s.status === 'PENDING' ? 'Pending' : '🔒 Final'}
                  </span>
                </td>
                <td>
                  <select
                    disabled={s.status === 'EVALUATED'}
                    value={s.assignedTo?._id || ''}
                    onChange={(e) => reassign(s._id, e.target.value)}
                  >
                    {evaluators.map((ev) => <option key={ev._id} value={ev._id}>{ev.name}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}