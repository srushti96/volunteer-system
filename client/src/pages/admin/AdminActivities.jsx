import { useState } from 'react';
import { activityAPI, adminAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import useFetch from '../../hooks/useFetch';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import Icon from '../../components/common/Icon';
import { formatDate } from '../../utils/helpers';

const AVAILABILITY_OPTIONS = ['Full-time', 'Part-time', 'Weekends', 'Weekdays', 'Evenings', 'Flexible'];

const CreateActivityModal = ({ volunteers, onCreated, onClose }) => {
  const toast = useToast();
  const [form, setForm] = useState({ volunteerId: '', eventName: '', participationDate: '', hoursLogged: '', status: 'upcoming' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const data = await activityAPI.create({ ...form, hoursLogged: Number(form.hoursLogged) || 0 });
      toast('Activity logged');
      onCreated(data.activity);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Log new activity</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><Icon name="x" size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Volunteer</label>
              <select className="form-input" value={form.volunteerId} onChange={set('volunteerId')} required>
                <option value="">Select a volunteer…</option>
                {volunteers.map(v => <option key={v.id} value={v.id}>{v.name} — {v.email}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Event name</label>
              <input className="form-input" value={form.eventName} onChange={set('eventName')} placeholder="Community Food Drive" required />
            </div>
            <div className="form-row">
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Date</label>
                <input className="form-input" type="date" value={form.participationDate} onChange={set('participationDate')} required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Hours logged</label>
                <input className="form-input" type="number" min="0" max="24" step="0.5" value={form.hoursLogged} onChange={set('hoursLogged')} placeholder="0" />
              </div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Status</label>
              <select className="form-input" value={form.status} onChange={set('status')}>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <div className="spinner" /> : 'Log activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AdminActivities = () => {
  const [showForm, setShowForm] = useState(false);
  const [activities, setActivities] = useState(null);

  const { data: actData, loading: actLoading } = useFetch(() => activityAPI.getAll(), []);
  const { data: volData }                       = useFetch(() => adminAPI.getVolunteers({ limit: 100 }), []);

  const allActivities = activities ?? actData?.activities ?? [];
  const volunteers    = volData?.volunteers ?? [];

  const volunteerMap = Object.fromEntries(volunteers.map(v => [v.id, v]));

  const handleCreated = (activity) => {
    setActivities(prev => [activity, ...(prev ?? actData?.activities ?? [])]);
  };

  return (
    <div className="page-body">
      <div className="page-header-row">
        <div>
          <div className="page-title">Activities</div>
          <div className="page-sub">All volunteer participation records</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Icon name="plus" size={15} /> Log activity
        </button>
      </div>

      {/* Summary chips */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Total',     value: allActivities.length,                                  bg: 'var(--gray-100)',  color: 'var(--gray-600)' },
          { label: 'Completed', value: allActivities.filter(a => a.status === 'completed').length, bg: 'var(--teal-50)',   color: 'var(--teal-600)' },
          { label: 'Upcoming',  value: allActivities.filter(a => a.status === 'upcoming').length,  bg: 'var(--blue-50)',   color: 'var(--blue-600)' },
          { label: 'Hours',     value: allActivities.reduce((s, a) => s + (a.hoursLogged || 0), 0), bg: 'var(--amber-50)',  color: 'var(--amber-400)' },
        ].map(s => (
          <span key={s.label} style={{ padding: '5px 12px', borderRadius: 20, background: s.bg, color: s.color, fontSize: 13, fontWeight: 500 }}>
            {s.label}: {s.value}
          </span>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          {actLoading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading…</div>
          ) : allActivities.length === 0 ? (
            <div className="empty-state">
              <Icon name="calendar" size={40} />
              <div className="empty-title">No activities yet</div>
              <p style={{ fontSize: 13 }}>Log the first activity using the button above</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr><th>Volunteer</th><th>Event</th><th>Date</th><th>Hours</th><th>Status</th></tr>
              </thead>
              <tbody>
                {allActivities.map(a => {
                  const vol = volunteerMap[a.volunteerId];
                  return (
                    <tr key={a.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar name={vol?.name || '?'} size={26} />
                          <span style={{ fontSize: 13.5 }}>{vol?.name || a.volunteerId}</span>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500 }}>{a.eventName}</td>
                      <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{formatDate(a.participationDate)}</td>
                      <td style={{ fontSize: 13 }}>{a.hoursLogged > 0 ? `${a.hoursLogged}h` : '—'}</td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showForm && (
        <CreateActivityModal
          volunteers={volunteers}
          onCreated={handleCreated}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default AdminActivities;
