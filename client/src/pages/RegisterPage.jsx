import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authAPI } from '../services/api';
import SkillsInput from '../components/common/SkillsInput';
import Icon from '../components/common/Icon';

const AVAILABILITY_OPTIONS = ['Full-time', 'Part-time', 'Weekends', 'Weekdays', 'Evenings', 'Flexible'];

const RegisterPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', address: '', skills: [], availability: 'Flexible',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const validateStep1 = () => {
    const errs = {};
    if (!form.name.trim())    errs.name = 'Name is required';
    if (!form.email.trim())   errs.email = 'Email is required';
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const { token, user } = await authAPI.register({
        name: form.name, email: form.email, password: form.password,
        phone: form.phone, address: form.address,
        skills: form.skills, availability: form.availability,
      });
      login(token, user);
      toast(`Welcome to VolunteerHub, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors({ submit: err.message });
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      <div style={{ width: 520, background: 'white', padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflowY: 'auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, background: 'var(--teal-400)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="heart" size={16} style={{ color: 'white' }} />
            </div>
            <span style={{ fontSize: 15, fontWeight: 600 }}>VolunteerHub</span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Create your account</h1>
          <p style={{ fontSize: 13, color: 'var(--gray-400)' }}>Step {step} of 2 — {step === 1 ? 'Account details' : 'Volunteer profile'}</p>
        </div>

        {/* Step progress */}
        <div style={{ display: 'flex', gap: 4, marginBottom: '1.5rem' }}>
          {[1, 2].map(s => (
            <div key={s} style={{ height: 3, flex: 1, borderRadius: 2, background: s <= step ? 'var(--teal-400)' : 'var(--gray-100)', transition: 'background 0.3s' }} />
          ))}
        </div>

        {errors.submit && <div className="alert alert-error">{errors.submit}</div>}

        <form onSubmit={step === 2 ? handleSubmit : (e) => { e.preventDefault(); if (validateStep1()) setStep(2); }}>
          {step === 1 ? (
            <>
              <div className="form-group">
                <label className="form-label">Full name</label>
                <input className={`form-input ${errors.name ? 'error' : ''}`} value={form.name} onChange={set('name')} placeholder="Jane Smith" autoFocus />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Email address</label>
                <input className={`form-input ${errors.email ? 'error' : ''}`} type="email" value={form.email} onChange={set('email')} placeholder="jane@example.com" />
                {errors.email && <div className="form-error">{errors.email}</div>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className={`form-input ${errors.password ? 'error' : ''}`} type="password" value={form.password} onChange={set('password')} placeholder="Min. 8 characters" />
                  {errors.password && <div className="form-error">{errors.password}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm password</label>
                  <input className={`form-input ${errors.confirmPassword ? 'error' : ''}`} type="password" value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="Repeat password" />
                  {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full">Continue</button>
            </>
          ) : (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone <span style={{ color: 'var(--gray-400)' }}>(optional)</span></label>
                  <input className="form-input" value={form.phone} onChange={set('phone')} placeholder="+1 555 0100" />
                </div>
                <div className="form-group">
                  <label className="form-label">Availability</label>
                  <select className="form-input" value={form.availability} onChange={set('availability')}>
                    {AVAILABILITY_OPTIONS.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address <span style={{ color: 'var(--gray-400)' }}>(optional)</span></label>
                <input className="form-input" value={form.address} onChange={set('address')} placeholder="123 Main St, City" />
              </div>
              <div className="form-group">
                <label className="form-label">Skills</label>
                <SkillsInput value={form.skills} onChange={v => setForm(f => ({ ...f, skills: v }))} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
                  {loading ? <div className="spinner" /> : 'Create account'}
                </button>
              </div>
            </>
          )}
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: 14, color: 'var(--gray-400)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--teal-600)', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>

      {/* Hero */}
      <div style={{ flex: 1, background: 'linear-gradient(135deg, var(--teal-600) 0%, var(--teal-400) 60%, var(--teal-200) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem' }}>
        <div style={{ color: 'white', maxWidth: 380 }}>
          <h2 style={{ fontSize: 28, fontWeight: 600, marginBottom: '1rem', lineHeight: 1.3 }}>Your skills can change lives</h2>
          <p style={{ fontSize: 15, opacity: 0.85, lineHeight: 1.6, marginBottom: '2rem' }}>Every contribution — big or small — creates ripples of positive change.</p>
          {['Flexible scheduling around your life', 'Match with causes you care about', 'Track your impact over time'].map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: '0.875rem' }}>
              <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                <Icon name="check" size={11} style={{ color: 'white' }} />
              </div>
              <span style={{ fontSize: 14, opacity: 0.9 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
