import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function EvaluationForm() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [score, setScore] = useState('');
  const [remarks, setRemarks] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/submissions/${id}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!window.confirm('Submit this evaluation? It will be FINAL and can never be edited.')) return;
    setBusy(true);
    try {
      const res = await api.post('/evaluations', { submissionId: id, score: Number(score), remarks });
      // Once the evaluation exists in state, the form disappears and the locked view shows
      setData((d) => ({ ...d, evaluation: res.data }));
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (!data) return error ? <p className="error">{error}</p> : <p>Loading...</p>;
  const { submission, evaluation } = data;

  return (
    <div>
      <Link to="/evaluator">← Back</Link>
      <div className="card">
        <h2>{submission.title}</h2>
        <p>{submission.description || 'No description provided.'}</p>
      </div>

      {evaluation ? (
        <div className="card locked">
          <h3>🔒 Final Evaluation</h3>
          <p><strong>Score:</strong> {evaluation.score} / 100</p>
          <p><strong>Remarks:</strong> {evaluation.remarks}</p>
          <p><strong>Submitted:</strong> {new Date(evaluation.submittedAt).toLocaleString()}</p>
          <p>Integrity seal:</p>
          <p className="mono">{evaluation.seal}</p>
          <p><em>This evaluation is final and cannot be modified.</em></p>
        </div>
      ) : (
        <form className="card" onSubmit={handleSubmit}>
          <h3>Submit Evaluation</h3>
          <label>Score (0–100)</label>
          <input type="number" min="0" max="100" value={score} onChange={(e) => setScore(e.target.value)} required />
          <label>Remarks</label>
          <textarea rows="4" maxLength="1000" value={remarks} onChange={(e) => setRemarks(e.target.value)} required />
          <label>
            <input type="checkbox" style={{ width: 'auto' }} checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            {' '}I understand this submission is final and cannot be changed.
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={!confirmed || busy}>{busy ? 'Submitting...' : 'Submit (Final)'}</button>
        </form>
      )}
    </div>
  );
}