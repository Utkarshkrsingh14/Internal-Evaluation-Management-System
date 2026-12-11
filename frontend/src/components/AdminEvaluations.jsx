import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function AdminEvaluations() {
  const [evals, setEvals] = useState([]);
  const [integrity, setIntegrity] = useState(null);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    try {
      const { data } = await api.get('/evaluations');
      setEvals(data);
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

  const verify = async () => {
    setError('');
    setVerifying(true);
    try {
      const { data } = await api.get('/evaluations/verify/all');
      const map = {};
      data.results.forEach((result) => { map[result.id] = result.valid; });
      setIntegrity(map);
      setSummary(`${data.total} checked · ${data.tampered} tampered`);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setVerifying(false);
    }
  };

  const average = evals.length
    ? (evals.reduce((sum, evaluation) => sum + evaluation.score, 0) / evals.length).toFixed(1)
    : '—';
  const verifiedCount = integrity ? Object.values(integrity).filter(Boolean).length : null;

  return (
    <div className="content-stack">
      {error && <p className="error-banner" role="alert">{error}</p>}
      <div className="stat-grid">
        <article className="stat-card">
          <span className="micro-label">FINAL RECORDS</span>
          <strong>{evals.length.toString().padStart(2, '0')}</strong>
          <p>Every one is write-once</p>
        </article>
        <article className="stat-card">
          <span className="micro-label">MEAN SCORE</span>
          <strong>{average}</strong>
          <p>Out of 100 · context still matters</p>
        </article>
        <article className="stat-card">
          <span className="micro-label">INTEGRITY STATUS</span>
          <strong>{verifiedCount === null ? '—' : `${verifiedCount}/${evals.length}`}</strong>
          <p>{verifiedCount === null ? 'Verification has not run yet' : 'Records matched their seals'}</p>
        </article>
      </div>

      <section className="card">
        <div className="panel-heading">
          <div>
            <span className="micro-label">AUDITABLE / IMMUTABLE</span>
            <h2>Evaluation records</h2>
            <p>Final means final. We even made the database agree.</p>
          </div>
          <div className="heading-side">
            {refreshing && <span className="refreshing">SYNCING</span>}
            <button type="button" className="secondary button-small" onClick={load} disabled={refreshing}>Refresh</button>
            <button type="button" className="button-small" onClick={verify} disabled={verifying}>
              {verifying ? 'Verifying...' : 'Run integrity check'}
            </button>
          </div>
        </div>
        {summary && <p className="lock-callout"><span className="lock-icon">✓</span><span>Integrity scan complete: <strong>{summary}</strong></span></p>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Submission</th><th>Evaluator</th><th>Score</th><th>Remarks</th><th>Submitted</th><th>Integrity</th></tr>
            </thead>
            <tbody>
              {evals.length === 0 && <tr><td className="table-empty" colSpan="6">{refreshing ? 'Loading evaluation records...' : 'No evaluations yet. Integrity is currently immaculate by default.'}</td></tr>}
              {evals.map((evaluation) => (
                <tr key={evaluation._id}>
                  <td><span className="table-primary">{evaluation.submission?.title || 'Submission unavailable'}</span></td>
                  <td>{evaluation.evaluator?.name || 'Unknown evaluator'}</td>
                  <td><span className="table-primary">{evaluation.score}</span><span className="table-secondary">/ 100</span></td>
                  <td>{evaluation.remarks}</td>
                  <td>{new Date(evaluation.submittedAt).toLocaleString()}</td>
                  <td>
                    {integrity === null || integrity[evaluation._id] === undefined
                      ? <span className="badge neutral">NOT CHECKED</span>
                      : integrity[evaluation._id]
                        ? <span className="badge ok"><i className="badge-dot" /> VERIFIED</span>
                        : <span className="badge bad"><i className="badge-dot" /> TAMPERED</span>}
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
