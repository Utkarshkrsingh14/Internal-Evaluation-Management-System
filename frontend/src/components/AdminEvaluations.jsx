import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function AdminEvaluations() {
  const [evals, setEvals] = useState([]);
  const [integrity, setIntegrity] = useState(null); // { id: true/false }
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/evaluations').then((r) => setEvals(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  const verify = async () => {
    setError('');
    try {
      const { data } = await api.get('/evaluations/verify/all');
      const map = {};
      data.results.forEach((r) => { map[r.id] = r.valid; });
      setIntegrity(map);
      setSummary(`${data.total} checked, ${data.tampered} tampered`);
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="card">
      <button onClick={verify}>Verify Integrity</button> {summary && <strong>{summary}</strong>}
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Submission</th><th>Evaluator</th><th>Score</th><th>Remarks</th><th>Submitted</th><th>Integrity</th></tr>
        </thead>
        <tbody>
          {evals.length === 0 && <tr><td colSpan="6">No evaluations yet.</td></tr>}
          {evals.map((e) => (
            <tr key={e._id}>
              <td>{e.submission?.title}</td>
              <td>{e.evaluator?.name}</td>
              <td>{e.score}</td>
              <td>{e.remarks}</td>
              <td>{new Date(e.submittedAt).toLocaleString()}</td>
              <td>
                {integrity === null ? '—' : integrity[e._id]
                  ? <span className="badge ok">Verified</span>
                  : <span className="badge bad">TAMPERED</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}