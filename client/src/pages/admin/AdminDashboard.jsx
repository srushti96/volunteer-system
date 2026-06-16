import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import Icon from '../../components/common/Icon';
import { formatDate } from '../../utils/helpers';

const STAT_CARDS = (stats) => [
  { label: 'Total volunteers',    value: stats.total,             bg: '#E1F5EE', color: '#0F6E56', icon: 'users'    },
  { label: 'Active',              value: stats.active,            bg: '#EAF3DE', color: '#3B6D11', icon: 'check'    },
  { label: 'Pending approval',    value: stats.pending,           bg: '#FAEEDA', color: '#854F0B', icon: 'activity' },
  { label: 'Total activities',    value: stats.totalActivities,   bg: '#E6F1FB', color: '#185FA5', icon: 'calendar' },
];

const AdminDashboard = () => {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    adminAPI.getStats()
      .then(d => setStats(d.stats))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading dashboard…</div>;
  if (error)   return <div className="alert alert-error" style={{ margin: '2rem' }}>{error}</div>;

  return (
    <div className="page-body">
      <div className="page-header">
        <div className="page-title">Dashboard</div>
        <div className="page-sub">Platform overview and recent activity</div>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        {STAT_CARDS(stats).map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg }}>
              <Icon name={s.icon} size={18} style={{ color: s.color }} />
            </div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Completion ratio */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header"><span className="card-title">Activity completion rate</span></div>
        <div className="card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, height: 10, background: 'var(--gray-100)', borderRadius: 5, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 5,
                background: 'var(--teal-400)',
                width: stats.totalActivities > 0 ? `${Math.round((stats.completedActivities / stats.totalActivities) * 100)}%` : '0%',
                transition: 'width 0.8s ease',
              }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--teal-600)', minWidth: 40 }}>
              {stats.totalActivities > 0 ? `${Math.round((stats.completedActivities / stats.totalActivities) * 100)}%` : '—'}
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 6 }}>
            {stats.completedActivities} of {stats.totalActivities} activities completed
          </div>
        </div>
      </div>

      {/* Recent registrations */}
      <div className="card">
        <div className="card-header"><span className="card-title">Recent registrations</span></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Volunteer</th><th>Skills</th><th>Availability</th><th>Status</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {stats.recentRegistrations.map(v => (
                <tr key={v.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar name={v.name} size={28} />
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 13.5 }}>{v.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{v.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="skills-wrap">
                      {v.skills?.slice(0, 2).map(s => <span key={s} className="skill-chip">{s}</span>)}
                      {v.skills?.length > 2 && <span className="skill-chip">+{v.skills.length - 2}</span>}
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{v.availability}</td>
                  <td><StatusBadge status={v.status} /></td>
                  <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{formatDate(v.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
