import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function AdminAssignments() {
  const [evaluators, setEvaluators] = useState([]);
  const [subs, setSubs] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    try {
      const [evaluatorResponse, submissionResponse] = await Promise.all([
        api.get('/users/evaluators'),
        api.get('/submissions'),
      ]);
      setEvaluators(evaluatorResponse.data);
      setSubs(submissionResponse.data);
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

  const create = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/submissions', form);
      setForm({ title: '', description: '', assignedTo: '' });
      await load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const reassign = async (id, assignedTo) => {
    setError('');
    try {
      await api.patch(`/submissions/${id}/assign`, { assignedTo });
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const pending = subs.filter((submission) => submission.status === 'PENDING').length;

  return (
    <div className="content-stack">
      {error && <p className="error-banner" role="alert">{error}</p>}
      <form className="card" onSubmit={create}>
        <div className="panel-heading">
          <div>
            <span className="micro-label">NEW WORK ITEM / ASSIGNMENT</span>
            <h2>Create & assign</h2>
            <p>Give the work a clear brief. The right evaluator does the rest.</p>
          </div>
          <span className="badge neutral">01 / INTAKE</span>
        </div>
        <div className="field-row">
          <div>
            <label htmlFor="submission-title">Submission title</label>
            <input id="submission-title" placeholder="e.g. Q3 onboarding proposal" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label htmlFor="submission-evaluator">Assign evaluator</label>
            <select id="submission-evaluator" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} required>
              <option value="">Choose an evaluator</option>
              {evaluators.map((evaluator) => <option key={evaluator._id} value={evaluator._id}>{evaluator.name} · {evaluator.email}</option>)}
            </select>
          </div>
        </div>
        <label htmlFor="submission-description">Brief / context <span className="subtle-copy">(optional)</span></label>
        <textarea id="submission-description" rows="3" placeholder="Add enough context for a thoughtful review. Future-you says thanks." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="submit" disabled={busy || evaluators.length === 0}>
          {busy ? 'Creating assignment...' : evaluators.length === 0 ? 'Add evaluators first' : 'Create assignment →'}
        </button>
      </form>

      <section className="card">
        <div className="panel-heading">
          <div>
            <span className="micro-label">WORKFLOW / LIVE QUEUE</span>
            <h2>All submissions</h2>
            <p>{subs.length} total · {pending} awaiting review · {subs.length - pending} locked as final</p>
          </div>
          <div className="heading-side">
            {refreshing && <span className="refreshing">SYNCING</span>}
            <button type="button" className="secondary button-small" onClick={load} disabled={refreshing}>Refresh</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Submission</th><th>Assigned evaluator</th><th>Status</th><th>Reassign</th></tr></thead>
            <tbody>
              {subs.length === 0 && <tr><td className="table-empty" colSpan="4">{refreshing ? 'Loading the assignment queue...' : 'No submissions yet. A suspiciously peaceful control room.'}</td></tr>}
              {subs.map((submission) => (
                <tr key={submission._id}>
                  <td><span className="table-primary">{submission.title}</span></td>
                  <td>
                    <span className="table-primary">{submission.assignedTo?.name || 'Unassigned'}</span>
                    <span className="table-secondary">{submission.assignedTo?.email}</span>
                  </td>
                  <td>
                    <span className={`badge ${submission.status === 'PENDING' ? 'pending' : 'final'}`}>
                      <i className="badge-dot" />{submission.status === 'PENDING' ? 'PENDING' : 'FINAL · LOCKED'}
                    </span>
                  </td>
                  <td>
                    <select
                      aria-label={`Reassign ${submission.title}`}
                      disabled={submission.status === 'EVALUATED'}
                      value={submission.assignedTo?._id || ''}
                      onChange={(e) => reassign(submission._id, e.target.value)}
                    >
                      {evaluators.map((evaluator) => <option key={evaluator._id} value={evaluator._id}>{evaluator.name}</option>)}
                    </select>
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
