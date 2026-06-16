import { useState } from 'react';
import { volunteerAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SkillsInput from '../../components/common/SkillsInput';
import StatusBadge from '../../components/common/StatusBadge';
import Icon from '../../components/common/Icon';
import { getInitials, getAvatarColor, formatDate } from '../../utils/helpers';

const AVAILABILITY_OPTIONS = ['Full-time', 'Part-time', 'Weekends', 'Weekdays', 'Evenings', 'Flexible'];

const VolunteerProfile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const [form, setForm] = useState({
    name:         user?.name         || '',
    phone:        user?.phone        || '',
    address:      user?.address      || '',
    skills:       user?.skills       || [],
    availability: user?.availability || 'Flexible',
  });

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const data = await volunteerAPI.updateProfile(form);
      updateUser(data.volunteer);
      toast('Profile updated successfully');
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '', skills: user?.skills || [], availability: user?.availability || 'Flexible' });
    setError('');
    setEditing(false);
  };

  const { bg, text } = getAvatarColor(user?.name || '');

  return (
    <div className="page-body">
      <div className="page-title" style={{ marginBottom: '1.5rem' }}>My profile</div>

      {/* Profile hero */}
      <div style={{ background: 'white', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-lg)', padding: '2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '1.5rem' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: bg, color: text, fontSize: 22, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {getInitials(user?.name)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{user?.name}</div>
          <div style={{ fontSize: 14, color: 'var(--gray-400)', marginTop: 2 }}>{user?.email}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <StatusBadge status={user?.status || 'pending'} />
            {user?.availability && (
              <span className="skill-chip">
                <Icon name="calendar" size={12} /> {user.availability}
              </span>
            )}
            {user?.createdAt && (
              <span style={{ fontSize: 12, color: 'var(--gray-400)' }}>Member since {formatDate(user.createdAt)}</span>
            )}
          </div>
        </div>
        {!editing && (
          <button className="btn btn-outline" onClick={() => setEditing(true)}>
            <Icon name="edit" size={14} /> Edit profile
          </button>
        )}
      </div>

      {editing ? (
        <div className="card">
          <div className="card-header"><span className="card-title">Edit profile</span></div>
          <form onSubmit={handleSubmit}>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="form-row">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Display name</label>
                  <input className="form-input" value={form.name} onChange={set('name')} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Phone</label>
                  <input className="form-input" value={form.phone} onChange={set('phone')} placeholder="+1 555 0100" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Address</label>
                  <input className="form-input" value={form.address} onChange={set('address')} placeholder="123 Main St, City" />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Availability</label>
                  <select className="form-input" value={form.availability} onChange={set('availability')}>
                    {AVAILABILITY_OPTIONS.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Skills</label>
                <SkillsInput value={form.skills} onChange={v => setForm(f => ({ ...f, skills: v }))} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-outline" onClick={handleCancel}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <div className="spinner" /> : 'Save changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div className="card">
          <div className="card-header"><span className="card-title">Profile details</span></div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: user?.skills?.length ? '1.25rem' : 0 }}>
              {[
                ['Email',        user?.email],
                ['Phone',        user?.phone        || '—'],
                ['Address',      user?.address      || '—'],
                ['Availability', user?.availability || '—'],
              ].map(([label, val]) => (
                <div key={label} style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', padding: '0.875rem' }}>
                  <div style={{ fontSize: 11, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 14, color: 'var(--gray-700)' }}>{val}</div>
                </div>
              ))}
            </div>
            {user?.skills?.length > 0 && (
              <>
                <hr className="divider" />
                <div style={{ fontSize: 11, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Skills</div>
                <div className="skills-wrap">
                  {user.skills.map(s => (
                    <span key={s} className="skill-chip" style={{ background: 'var(--teal-50)', borderColor: 'var(--teal-100)', color: 'var(--teal-600)' }}>{s}</span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VolunteerProfile;
