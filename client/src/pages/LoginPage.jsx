import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authAPI } from '../services/api';
import Icon from '../components/common/Icon';

const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const fillDemo = (role) => {
    setError('');
    setForm(role === 'admin'
      ? { email: 'admin@volunteerHub.org', password: 'admin123' }
      : { email: 'james@example.com',       password: 'volunteer123' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { token, user } = await authAPI.login(form);
      login(token, user);
      toast(`Welcome back, ${user.name.split(' ')[0]}!`);
      // Respect redirect-after-login, then role-based default
      navigate(from || (user.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Form panel */}
      <div style={{ width: 480, background: 'white', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, background: 'var(--teal-400)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="heart" size={16} style={{ color: 'white' }} />
            </div>
            <span style={{ fontSize: 15, fontWeight: 600 }}>VolunteerHub</span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Sign in</h1>
          <p style={{ fontSize: 14, color: 'var(--gray-400)' }}>Good to see you again.</p>
        </div>

        {/* Demo buttons */}
        <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
          <button className="btn btn-outline btn-sm" onClick={() => fillDemo('admin')} style={{ flex: 1 }}>
            <Icon name="shield" size={14} /> Admin demo
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => fillDemo('volunteer')} style={{ flex: 1 }}>
            <Icon name="user" size={14} /> Volunteer demo
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password} onChange={set('password')} placeholder="••••••••" required />
          </div>
          <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? <div className="spinner" /> : 'Sign in'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: 14, color: 'var(--gray-400)' }}>
          No account?{' '}
          <Link to="/register" style={{ color: 'var(--teal-600)', fontWeight: 500, textDecoration: 'none' }}>Register as volunteer</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: '0.5rem' }}>
          <Link to="/" style={{ fontSize: 13, color: 'var(--gray-400)', textDecoration: 'none' }}>← Back to home</Link>
        </p>
      </div>

      {/* Hero panel */}
      <div style={{ flex: 1, background: 'linear-gradient(135deg, var(--teal-600) 0%, var(--teal-400) 60%, var(--teal-200) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem' }}>
        <div style={{ color: 'white', maxWidth: 400 }}>
          <h2 style={{ fontSize: 28, fontWeight: 600, marginBottom: '1rem', lineHeight: 1.3 }}>Make a difference in your community</h2>
          <p style={{ fontSize: 15, opacity: 0.85, lineHeight: 1.6, marginBottom: '2rem' }}>Join thousands of volunteers who are creating positive change every day.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {[['1,240+', 'Active volunteers'], ['380+', 'Events completed'], ['12k+', 'Hours donated'], ['48', 'Organizations']].map(([num, label]) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                <div style={{ fontSize: 24, fontWeight: 700 }}>{num}</div>
                <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
