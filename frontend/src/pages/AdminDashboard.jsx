import { useState } from 'react';
import AdminEvaluations from '../components/AdminEvaluations';
import AdminAssignments from '../components/AdminAssignments';
import AdminAudit from '../components/AdminAudit';

export default function AdminDashboard() {
  const [tab, setTab] = useState('evaluations');
  const tabs = [
    ['evaluations', 'Evaluations'],
    ['assignments', 'Assignments'],
    ['audit', 'Audit Log'],
  ];

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <div className="tabs">
        {tabs.map(([key, label]) => (
          <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'evaluations' && <AdminEvaluations />}
      {tab === 'assignments' && <AdminAssignments />}
      {tab === 'audit' && <AdminAudit />}
    </div>
  );
}