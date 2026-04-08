import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plane, LogOut, User, DollarSign, Wallet, BookOpen } from 'lucide-react';

const NavLink = ({ label, to, icon }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <span
      onClick={() => navigate(to)}
      style={{
        cursor: 'pointer',
        color: active ? 'var(--color-sunset-light)' : 'var(--color-sand)',
        fontWeight: active ? '600' : '400',
        display: 'flex',
        alignItems: 'center',
        gap: '0.35rem',
        fontSize: '0.95rem',
        transition: 'color 0.2s',
        borderBottom: active ? '2px solid var(--color-sunset-light)' : '2px solid transparent',
        paddingBottom: '2px',
      }}
      onMouseEnter={e => e.currentTarget.style.color = 'var(--color-sunset-light)'}
      onMouseLeave={e => { if (!active) e.currentTarget.style.color = 'var(--color-sand)'; }}
    >
      {icon} {label}
    </span>
  );
};

const Navbar = () => {
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('userPrefs');
    navigate('/auth');
  };

  return (
    <nav className="glass-panel" style={{
      margin: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0.9rem 2rem',
      gap: '1rem',
      flexWrap: 'wrap'
    }}>
      {/* Logo */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
        onClick={() => navigate('/dashboard')}
      >
        <Plane color="var(--color-sunset-light)" />
        <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--color-sunset-glow)', whiteSpace: 'nowrap' }}>
          TripGenie Ai
        </h2>
      </div>

      {/* Nav links */}
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <NavLink label="Budget" to="/budget" icon={<Wallet size={16} />} />
        <NavLink label="Currency" to="/currency" icon={<DollarSign size={16} />} />
        <NavLink label="Journeys" to="/journeys" icon={<BookOpen size={16} />} />
        <NavLink label="Profile" to="/profile" icon={<User size={16} />} />
      </div>

      {/* User + logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '1px solid var(--color-glass-border)', paddingLeft: '1rem' }}>
        <span
          style={{ fontWeight: '500', cursor: 'pointer', color: 'var(--color-sand)' }}
          onClick={() => navigate('/profile')}
        >
          Hey, {userData.username || 'Traveler'}
        </span>
        <LogOut
          size={20}
          color="var(--color-sunset)"
          style={{ cursor: 'pointer', flexShrink: 0 }}
          onClick={handleLogout}
          title="Logout"
        />
      </div>
    </nav>
  );
};

export default Navbar;
