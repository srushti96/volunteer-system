import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';

const FEATURES = [
  { icon: 'shield', bg: '#E1F5EE', color: '#0F6E56', title: 'Secure authentication', desc: 'JWT-based auth with role-based access control. Admins and volunteers see only what they need.' },
  { icon: 'users',  bg: '#E6F1FB', color: '#185FA5', title: 'Admin management',       desc: 'Full volunteer oversight — search, filter, approve, reject, and delete records from a single dashboard.' },
  { icon: 'activity', bg: '#FAEEDA', color: '#854F0B', title: 'Activity tracking',    desc: 'Log participation hours, track event history, and build a record of community contribution.' },
  { icon: 'chart',  bg: '#EAF3DE', color: '#3B6D11', title: 'Live analytics',         desc: 'Dashboard stats give coordinators instant visibility into volunteer engagement and pipeline.' },
];

const HomePage = () => (
  <div>
    <nav style={{ background: 'white', borderBottom: '1px solid var(--gray-100)', padding: '0 2rem', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 30, height: 30, background: 'var(--teal-400)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="heart" size={15} style={{ color: 'white' }} />
        </div>
        <span style={{ fontSize: 15, fontWeight: 600 }}>VolunteerHub</span>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <Link to="/login"    className="btn btn-outline">Sign in</Link>
        <Link to="/register" className="btn btn-primary">Volunteer now</Link>
      </div>
    </nav>

    <div style={{ maxWidth: 960, margin: '0 auto', padding: '2rem' }}>
      {/* Hero */}
      <div style={{ background: 'white', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-lg)', padding: '3.5rem 3rem', textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.75rem', lineHeight: 1.2 }}>
          Coordinate volunteers.<br /><span style={{ color: 'var(--teal-400)' }}>Create impact.</span>
        </h1>
        <p style={{ fontSize: 16, color: 'var(--gray-500)', maxWidth: 480, margin: '0 auto 2rem', lineHeight: 1.6 }}>
          VolunteerHub connects passionate people with meaningful causes — making coordination effortless for organizers and fulfilling for volunteers.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link to="/register" className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: 15 }}>
            <Icon name="heart" size={16} /> Get started
          </Link>
          <Link to="/login" className="btn btn-outline" style={{ padding: '0.75rem 2rem', fontSize: 15 }}>
            Sign in
          </Link>
        </div>
      </div>

      {/* Features */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {FEATURES.map(f => (
          <div key={f.title} style={{ background: 'white', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-md)', padding: '1.5rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Icon name={f.icon} size={20} style={{ color: f.color }} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: '0.5rem' }}>{f.title}</div>
            <div style={{ fontSize: 13, color: 'var(--gray-500)', lineHeight: 1.5 }}>{f.desc}</div>
          </div>
        ))}
      </div>

      {/* Demo credentials */}
      <div style={{ background: 'white', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-lg)', padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: 12, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>Demo credentials</div>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { role: 'Admin',     email: 'admin@volunteerHub.org', pass: 'admin123' },
            { role: 'Volunteer', email: 'james@example.com',      pass: 'volunteer123' },
          ].map(c => (
            <div key={c.role} style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', padding: '1rem 1.5rem', textAlign: 'left', minWidth: 200 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--teal-600)', marginBottom: 6 }}>{c.role}</div>
              <code style={{ display: 'block', fontSize: 12, color: 'var(--gray-600)' }}>{c.email}</code>
              <code style={{ display: 'block', fontSize: 12, color: 'var(--gray-400)', marginTop: 2 }}>{c.pass}</code>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default HomePage;
