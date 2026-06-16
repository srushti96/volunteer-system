import { useNavigate } from 'react-router-dom';
import { volunteerAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import Icon from '../../components/common/Icon';
import { formatDate, getAvatarColor, getInitials } from '../../utils/helpers';

const VolunteerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading } = useFetch(() => volunteerAPI.getActivities(), []);
  const activities = data?.activities ?? [];

  const completed  = activities.filter(a => a.status === 'completed');
  const upcoming   = activities.filter(a => a.status === 'upcoming');
  const totalHours = completed.reduce((s, a) => s + (a.hoursLogged || 0), 0);

  const { bg, text } = getAvatarColor(user?.name || '');

  return (
    <div className="page-body">
      {/* Profile hero */}
      <div style={{ background: 'white', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-lg)', padding: '2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: bg, color: text, fontSize: 20, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {getInitials(user?.name)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Welcome back</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 2 }}>{user?.name}</div>
          <div style={{ marginTop: 6 }}><StatusBadge status={user?.status || 'pending'} /></div>
        </div>
        <button className="btn btn-outline" onClick={() => navigate('/profile')}>
          <Icon name="edit" size={14} /> Edit profile
        </button>
      </div>

      {/* Pending notice */}
      {user?.status === 'pending' && (
        <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
          <Icon name="info" size={15} style={{ display: 'inline', marginRight: 6 }} />
          Your registration is pending admin approval. You'll be notified once approved.
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Activities joined', value: activities.length, bg: '#E1F5EE', color: '#0F6E56', icon: 'calendar'  },
          { label: 'Completed',         value: completed.length,  bg: '#EAF3DE', color: '#3B6D11', icon: 'check'     },
          { label: 'Hours donated',     value: totalHours,        bg: '#FAEEDA', color: '#854F0B', icon: 'activity'  },
          { label: 'Upcoming',          value: upcoming.length,   bg: '#E6F1FB', color: '#185FA5', icon: 'arrow_r'   },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg }}>
              <Icon name={s.icon} size={18} style={{ color: s.color }} />
            </div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent activities */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent activities</span>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/activities')}>View all</button>
        </div>
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading…</div>
          ) : activities.length === 0 ? (
            <div className="empty-state">
              <Icon name="calendar" size={36} />
              <div className="empty-title">No activities yet</div>
              <p style={{ fontSize: 13 }}>Your participation history will appear here</p>
            </div>
          ) : (
            <table>
              <thead><tr><th>Event</th><th>Date</th><th>Hours</th><th>Status</th></tr></thead>
              <tbody>
                {activities.slice(0, 5).map(a => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 500 }}>{a.eventName}</td>
                    <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{formatDate(a.participationDate)}</td>
                    <td style={{ fontSize: 13 }}>{a.hoursLogged > 0 ? `${a.hoursLogged}h` : '—'}</td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Skills card */}
      {user?.skills?.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-header"><span className="card-title">My skills</span></div>
          <div className="card-body">
            <div className="skills-wrap">
              {user.skills.map(s => (
                <span key={s} className="skill-chip" style={{ background: 'var(--teal-50)', borderColor: 'var(--teal-100)', color: 'var(--teal-600)' }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VolunteerDashboard;
