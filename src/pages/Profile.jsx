import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BackHome from '../components/BackHome';
import { UserCircle, Save, Pencil } from 'lucide-react';

const getRegistry = () => JSON.parse(localStorage.getItem('userRegistry') || '{}');
const saveRegistry = (reg) => localStorage.setItem('userRegistry', JSON.stringify(reg));

const Profile = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', newPassword: '' });
  const [prefs, setPrefs] = useState({});
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm({ username: userData.username || '', email: userData.email || '', newPassword: '' });
    const p = JSON.parse(localStorage.getItem('userPrefs') || '{}');
    setPrefs(p);
  }, [userData]);

  const handleSave = (e) => {
    e.preventDefault();
    setError('');
    const reg = getRegistry();
    const oldEmail = userData.email;
    const user = reg[oldEmail];
    if (!user) { setError('Could not find your account. Please log in again.'); return; }

    // Update registry
    const updatedUser = {
      ...user,
      username: form.username || user.username,
      email: form.email || user.email,
      password: form.newPassword || user.password
    };

    if (form.email !== oldEmail) {
      delete reg[oldEmail];
    }
    reg[updatedUser.email] = updatedUser;
    saveRegistry(reg);

    const newUserData = { email: updatedUser.email, username: updatedUser.username };
    localStorage.setItem('user', JSON.stringify(newUserData));
    setUserData(newUserData);
    setEditing(false);
    setSuccess('Profile updated successfully!');
    setTimeout(() => setSuccess(''), 4000);
  };

  return (
    <div className="app-container">
      <Navbar />
      <div className="main-content" style={{ padding: '1rem 1rem 3rem' }}>
        <BackHome />

        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <UserCircle size={72} color="var(--color-sunset-light)" strokeWidth={1.5} />
            <h1 style={{ marginTop: '1rem', marginBottom: '0.25rem' }}>{userData.username || 'Traveler'}</h1>
            <p style={{ color: 'var(--color-sand)' }}>{userData.email}</p>
          </div>

          {success && (
            <div style={{ background: 'rgba(50,200,100,0.15)', border: '1px solid rgba(50,200,100,0.4)', borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#aaffcc', textAlign: 'center' }}>
              {success}
            </div>
          )}
          {error && (
            <div style={{ background: 'rgba(220,50,50,0.15)', border: '1px solid rgba(220,50,50,0.4)', borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#ffaaaa', textAlign: 'center' }}>
              {error}
            </div>
          )}

          {/* Profile Details Card */}
          <div className="glass-panel" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>Personal Information</h3>
              {!editing && (
                <button onClick={() => setEditing(true)} className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                  <Pencil size={16} /> Edit
                </button>
              )}
            </div>

            {!editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {[['Username', userData.username], ['Email', userData.email]].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--color-glass-border)' }}>
                    <span style={{ color: 'var(--color-sand)', fontSize: '0.9rem' }}>{label}</span>
                    <span style={{ fontWeight: '500' }}>{value || '—'}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-sand)', fontSize: '0.9rem' }}>Password</span>
                  <span style={{ fontWeight: '500', letterSpacing: '0.2em' }}>••••••••</span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSave}>
                <div className="input-group">
                  <label className="input-label">Username</label>
                  <input type="text" className="input-field" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="input-label">Email</label>
                  <input type="email" className="input-field" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="input-group" style={{ marginBottom: '2rem' }}>
                  <label className="input-label">New Password <span style={{ color: 'var(--color-sand)', fontSize: '0.8rem' }}>(leave blank to keep current)</span></label>
                  <input type="password" className="input-field" placeholder="New password..." value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    <Save size={16} /> Save Changes
                  </button>
                  <button type="button" onClick={() => setEditing(false)} className="btn btn-outline" style={{ flex: 1 }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Travel Preferences Card */}
          <div className="glass-panel">
            <h3 style={{ marginBottom: '1.5rem' }}>Travel Preferences</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--color-glass-border)' }}>
                <span style={{ color: 'var(--color-sand)', fontSize: '0.9rem' }}>Dream Destinations</span>
                <span style={{ fontWeight: '500' }}>{prefs.destinations?.join(', ') || 'Not set'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--color-glass-border)' }}>
                <span style={{ color: 'var(--color-sand)', fontSize: '0.9rem' }}>Interests</span>
                <span style={{ fontWeight: '500' }}>{prefs.interests?.join(', ') || 'Not set'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-sand)', fontSize: '0.9rem' }}>Budget Style</span>
                <span style={{ fontWeight: '500' }}>{prefs.budgetRange || 'Not set'}</span>
              </div>
            </div>
            <button
              style={{ marginTop: '1.5rem', width: '100%' }}
              className="btn btn-outline"
              onClick={() => navigate('/onboarding')}
            >
              Update Travel Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
