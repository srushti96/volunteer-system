import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getInitials, getAvatarColor } from '../../utils/helpers';
import Icon from './Icon';

const VOLUNTEER_NAV = [
  { to: '/dashboard',   label: 'Dashboard',    icon: 'home',     section: 'Overview' },
  { to: '/profile',     label: 'My Profile',   icon: 'user',     section: 'Account' },
  { to: '/activities',  label: 'My Activities',icon: 'calendar', section: 'Account' },
];

const ADMIN_NAV = [
  { to: '/admin',            label: 'Dashboard',  icon: 'chart',    section: 'Overview' },
  { to: '/admin/volunteers', label: 'Volunteers', icon: 'users',    section: 'Management' },
  { to: '/admin/activities', label: 'Activities', icon: 'activity', section: 'Management' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin  = user?.role === 'admin';
  const navItems = isAdmin ? ADMIN_NAV : VOLUNTEER_NAV;
  const sections = [...new Set(navItems.map(n => n.section))];
  const { bg, text } = getAvatarColor(user?.name || '');

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ padding: '1.5rem 1.25rem 1rem', borderBottom: '1px solid var(--gray-100)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: 'var(--teal-400)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="heart" size={16} style={{ color: 'white' }} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>VolunteerHub</div>
            <div style={{ fontSize: 11, color: 'var(--gray-400)' }}>{isAdmin ? 'Admin console' : 'Volunteer portal'}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '0.75rem', flex: 1 }}>
        {sections.map(section => (
          <div key={section} style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--gray-400)', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '0 0.5rem', marginBottom: '0.4rem' }}>
              {section}
            </div>
            {navItems.filter(n => n.section === section).map(item => (
              <NavLink
                key={item.to} to={item.to} end={item.to === '/admin' || item.to === '/dashboard'}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '0.5rem 0.625rem', borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer', fontSize: '13.5px', textDecoration: 'none',
                  color: isActive ? 'var(--teal-600)' : 'var(--gray-600)',
                  background: isActive ? 'var(--teal-50)' : 'transparent',
                  fontWeight: isActive ? 500 : 400,
                  transition: 'all 0.15s',
                })}
              >
                <Icon name={item.icon} size={16} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User pill */}
      <div style={{ padding: '1rem', borderTop: '1px solid var(--gray-100)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: bg, color: text, fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {getInitials(user?.name)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--gray-400)', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={handleLogout} title="Sign out"
            style={{ color: 'var(--gray-400)', padding: 4 }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--coral-400)'; e.currentTarget.style.background = 'var(--coral-50)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--gray-400)'; e.currentTarget.style.background = 'transparent'; }}>
            <Icon name="logout" size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
