import { useState } from 'react';
import AdminEvaluations from '../components/AdminEvaluations';
import AdminAssignments from '../components/AdminAssignments';
import AdminAudit from '../components/AdminAudit';

const tabs = [
  ['evaluations', 'Evaluations'],
  ['assignments', 'Assignments'],
  ['audit', 'Audit trail'],
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('evaluations');

  return (
    <div>
      <header className="page-heading">
        <div>
          <span className="eyebrow">CONTROL ROOM / ADMIN</span>
          <h1>Operational control.</h1>
          <p>Every assignment has an owner. Every final score has a paper trail. Your spreadsheet can take the afternoon off.</p>
        </div>
        <div className="heading-side">
          <span className="live-indicator"><i className="live-dot" /> SYSTEM NOMINAL</span>
        </div>
      </header>
      <nav className="tabs" aria-label="Admin dashboard sections">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={tab === key ? 'active' : ''} aria-current={tab === key ? 'page' : undefined} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </nav>
      <section className="page-enter" key={tab}>
        {tab === 'evaluations' && <AdminEvaluations />}
        {tab === 'assignments' && <AdminAssignments />}
        {tab === 'audit' && <AdminAudit />}
      </section>
    </div>
  );
}
