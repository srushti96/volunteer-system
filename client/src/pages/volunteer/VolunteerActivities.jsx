import { volunteerAPI } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import StatusBadge from '../../components/common/StatusBadge';
import Icon from '../../components/common/Icon';
import { formatDate } from '../../utils/helpers';

const VolunteerActivities = () => {
  const { data, loading } = useFetch(() => volunteerAPI.getActivities(), []);
  const activities = data?.activities ?? [];

  const completed  = activities.filter(a => a.status === 'completed');
  const totalHours = completed.reduce((s, a) => s + (a.hoursLogged || 0), 0);

  return (
    <div className="page-body">
      <div className="page-header">
        <div className="page-title">My activities</div>
        <div className="page-sub">Participation history and upcoming commitments</div>
      </div>

      {/* Summary */}
      {activities.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Total',     value: activities.length, bg: 'var(--gray-100)',  color: 'var(--gray-600)' },
            { label: 'Completed', value: completed.length,  bg: 'var(--teal-50)',   color: 'var(--teal-600)' },
            { label: 'Upcoming',  value: activities.filter(a => a.status === 'upcoming').length, bg: 'var(--blue-50)', color: 'var(--blue-600)' },
            { label: 'Hours',     value: `${totalHours}h`,  bg: 'var(--amber-50)',  color: 'var(--amber-400)' },
          ].map(s => (
            <span key={s.label} style={{ padding: '5px 12px', borderRadius: 20, background: s.bg, color: s.color, fontSize: 13, fontWeight: 500 }}>
              {s.label}: {s.value}
            </span>
          ))}
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading…</div>
          ) : activities.length === 0 ? (
            <div className="empty-state">
              <Icon name="calendar" size={40} />
              <div className="empty-title">No activities recorded</div>
              <p style={{ fontSize: 13, maxWidth: 300, margin: '0 auto' }}>
                Your participation history will appear here once an admin logs activities for you.
              </p>
            </div>
          ) : (
            <table>
              <thead>
                <tr><th>Event</th><th>Date</th><th>Hours logged</th><th>Status</th></tr>
              </thead>
              <tbody>
                {activities
                  .sort((a, b) => new Date(b.participationDate) - new Date(a.participationDate))
                  .map(a => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 500 }}>{a.eventName}</td>
                      <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{formatDate(a.participationDate)}</td>
                      <td style={{ fontSize: 13 }}>
                        {a.hoursLogged > 0
                          ? <span style={{ color: 'var(--teal-600)', fontWeight: 500 }}>{a.hoursLogged}h</span>
                          : <span style={{ color: 'var(--gray-400)' }}>—</span>}
                      </td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolunteerActivities;
