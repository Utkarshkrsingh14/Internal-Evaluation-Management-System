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
    api.get(`/submissions/${id}`).then((response) => setData(response.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!window.confirm('Submit this evaluation? It will be FINAL and can never be edited.')) return;
    setBusy(true);
    try {
      const response = await api.post('/evaluations', { submissionId: id, score: Number(score), remarks });
      setData((current) => ({ ...current, evaluation: response.data }));
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    if (error) return <p className="error-banner" role="alert">{error}</p>;
    return <div className="loading-screen"><div><div className="loader" />Loading submission</div></div>;
  }

  const { submission, evaluation } = data;

  return (
    <div>
      <header className="page-heading">
        <div>
          <Link className="eyebrow" to="/evaluator">← BACK TO QUEUE</Link>
          <h1>{evaluation ? 'Decision archived.' : 'Make it count.'}</h1>
          <p>{evaluation ? 'This evaluation is locked and preserved as submitted.' : 'Review the brief, score with care, and leave a useful trail of reasoning.'}</p>
        </div>
        <span className={`badge ${evaluation ? 'final' : 'pending'}`}>
          <i className="badge-dot" />{evaluation ? 'FINAL RECORD' : 'AWAITING REVIEW'}
        </span>
      </header>

      <div className="content-stack">
        <section className="card">
          <div className="panel-heading">
            <div>
              <span className="micro-label">SUBMISSION / REVIEW BRIEF</span>
              <h2>{submission.title}</h2>
            </div>
            <span className="badge neutral">ID · {String(submission._id).slice(-8).toUpperCase()}</span>
          </div>
          <p className="notice">{submission.description || 'No additional context supplied. Trust your rubric; it has been training for this.'}</p>
        </section>

        {evaluation ? (
          <section className="card locked">
            <div className="panel-heading">
              <div>
                <span className="micro-label">WRITE-ONCE RECORD / VERIFIED FORMAT</span>
                <h2>Final evaluation</h2>
              </div>
              <span className="score-ring">{evaluation.score}<small style={{ fontSize: 8 }}>/100</small></span>
            </div>
            <p><strong className="table-primary">Evaluator remarks</strong></p>
            <p className="notice">{evaluation.remarks}</p>
            <div className="field-row">
              <div><span className="micro-label">SUBMITTED</span><p className="notice">{new Date(evaluation.submittedAt).toLocaleString()}</p></div>
              <div><span className="micro-label">RECORD STATUS</span><p><span className="badge ok"><i className="badge-dot" /> FINAL · IMMUTABLE</span></p></div>
            </div>
            <div className="seal-box">
              <span className="micro-label">INTEGRITY SEAL / HMAC-SHA256</span>
              <span className="mono">{evaluation.seal}</span>
            </div>
            <div className="lock-callout"><span className="lock-icon">✓</span><span>This score is final and cannot be changed. The seal makes tampering easier to spot than a suspiciously edited spreadsheet.</span></div>
          </section>
        ) : (
          <form className="card" onSubmit={handleSubmit}>
            <div className="panel-heading">
              <div>
                <span className="micro-label">ASSESSMENT / FINAL SUBMISSION</span>
                <h2>Submit evaluation</h2>
                <p>Take a breath. This one is a one-way door.</p>
              </div>
              <span className="badge pending">DRAFT</span>
            </div>
            <div className="score-input">
              <label htmlFor="evaluation-score">Score <span className="subtle-copy">/ 100</span></label>
              <input id="evaluation-score" type="number" min="0" max="100" step="1" placeholder="—" value={score} onChange={(e) => setScore(e.target.value)} required />
            </div>
            <label htmlFor="evaluation-remarks">Evaluator remarks</label>
            <textarea id="evaluation-remarks" rows="5" maxLength="1000" placeholder="What worked? What could be stronger? Give the next person something useful." value={remarks} onChange={(e) => setRemarks(e.target.value)} required />
            <span className="field-hint">{remarks.length} / 1000 characters · specificity beats “looks good”</span>
            <label className="inline-check">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
              <span>I have reviewed this evaluation and understand it cannot be edited or deleted after submission.</span>
            </label>
            {error && <p className="error-banner" role="alert">{error}</p>}
            <button type="submit" disabled={!confirmed || busy}>{busy ? 'Sealing evaluation...' : 'Submit final evaluation →'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
