import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlaneTakeoff, KeyRound, ArrowLeft } from 'lucide-react';


// Simple "user registry" stored in localStorage key 'userRegistry'
const getRegistry = () => JSON.parse(localStorage.getItem('userRegistry') || '{}');
const saveRegistry = (reg) => localStorage.setItem('userRegistry', JSON.stringify(reg));

const Auth = () => {
  const navigate = useNavigate();

  // Detect if any user already exists → default to Sign-In
  const existingUsers = getRegistry();
  const hasExistingUsers = Object.keys(existingUsers).length > 0;

  const [mode, setMode] = useState(hasExistingUsers ? 'login' : 'signup');
  // mode: 'login' | 'signup' | 'forgot' | 'reset'

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [newPass, setNewPass]   = useState('');
  const [confirm, setConfirm]   = useState('');
  const [username, setUsername] = useState('');
  const [error, setError]       = useState('');
  const [successMsg, setSuccess] = useState('');

  useEffect(() => {
    setError(''); setSuccess('');
  }, [mode]);

  // ── Sign Up ──
  const handleSignup = (e) => {
    e.preventDefault();
    setError('');
    const reg = getRegistry();
    if (reg[email]) { setError('An account with this email already exists. Please sign in.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    const user = { email, username: username || email.split('@')[0], password };
    reg[email] = user;
    saveRegistry(reg);
    localStorage.setItem('user', JSON.stringify({ email: user.email, username: user.username }));
    navigate('/onboarding');
  };

  // ── Sign In ──
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    const reg = getRegistry();
    const user = reg[email];
    if (!user) { setError('No account found. Please sign up first.'); return; }
    if (user.password !== password) { setError('Incorrect password. Try again or use Forgot Password.'); return; }
    localStorage.setItem('user', JSON.stringify({ email: user.email, username: user.username }));
    // If they have prefs, go to dashboard; else onboard
    const prefs = localStorage.getItem('userPrefs');
    navigate(prefs ? '/dashboard' : '/onboarding');
  };

  // ── Forgot password: verify email exists ──
  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setError('');
    const reg = getRegistry();
    if (!reg[email]) { setError('No account found with that email.'); return; }
    setMode('reset');
  };

  // ── Reset password ──
  const handleReset = (e) => {
    e.preventDefault();
    setError('');
    if (newPass.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (newPass !== confirm) { setError('Passwords do not match.'); return; }
    const reg = getRegistry();
    reg[email] = { ...reg[email], password: newPass };
    saveRegistry(reg);
    setSuccess('Password updated! You can now sign in.');
    setMode('login');
  };


  const panelStyle = { maxWidth: '420px', width: '100%', textAlign: 'center' };


  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass-panel-dark animate-fade-in" style={panelStyle}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <PlaneTakeoff size={48} color="var(--color-sunset)" style={{ marginBottom: '1rem' }} />
          <h1 style={{ marginBottom: '0.25rem' }}>TripGenie Ai Hub</h1>
          <p style={{ color: 'var(--color-sand)', opacity: 0.8, marginTop: 0 }}>
            {mode === 'signup' ? 'Create your travel profile' : 'Welcome back, explorer'}
          </p>
        </div>

        {/* Error / Success banners */}
        {error && (
          <div style={{ background: 'rgba(220,50,50,0.15)', border: '1px solid rgba(220,50,50,0.4)', borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#ffaaaa' }}>
            {error}
          </div>
        )}
        {successMsg && (
          <div style={{ background: 'rgba(50,200,100,0.15)', border: '1px solid rgba(50,200,100,0.4)', borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#aaffcc' }}>
            {successMsg}
          </div>
        )}

        {/* ── SIGN UP ── */}
        {mode === 'signup' && (
          <>
            <form onSubmit={handleSignup} style={{ textAlign: 'left' }}>
              <div className="input-group">
                <label className="input-label">Username</label>
                <input type="text" className="input-field" placeholder="Choose a username" value={username} onChange={e => setUsername(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input type="email" className="input-field" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="input-group" style={{ marginBottom: '2rem' }}>
                <label className="input-label">Password</label>
                <input type="password" className="input-field" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>Create Account</button>
            </form>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-sand)', marginTop: '1.5rem' }}>
              Already have an account?{' '}
              <span onClick={() => setMode('login')} style={{ color: 'var(--color-sunset-light)', cursor: 'pointer', fontWeight: '500' }}>Sign In</span>
            </p>
          </>
        )}

        {/* ── SIGN IN ── */}
        {mode === 'login' && (
          <>
            <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input type="email" className="input-field" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="input-group">
                <label className="input-label">Password</label>
                <input type="password" className="input-field" placeholder="Your password" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div style={{ textAlign: 'right', marginBottom: '2rem' }}>
                <span onClick={() => setMode('forgot')} style={{ fontSize: '0.8rem', color: 'var(--color-sunset-light)', cursor: 'pointer' }}>
                  Forgot Password?
                </span>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>Sign In</button>
            </form>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-sand)', marginTop: '1.5rem' }}>
              New here?{' '}
              <span onClick={() => setMode('signup')} style={{ color: 'var(--color-sunset-light)', cursor: 'pointer', fontWeight: '500' }}>Create Account</span>
            </p>
          </>
        )}

        {/* ── FORGOT PASSWORD ── */}
        {mode === 'forgot' && (
          <>
            <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
              <button onClick={() => setMode('login')} className="btn" style={{ background: 'transparent', padding: '0', color: 'var(--color-sand)', gap: '0.5rem', fontSize: '0.875rem' }}>
                <ArrowLeft size={16} /> Back to Sign In
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--color-sunset)' }}>
              <KeyRound size={36} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Forgot Password</h3>
            <p style={{ color: 'var(--color-sand)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              Enter your registered email and we'll let you reset your password.
            </p>
            <form onSubmit={handleForgotSubmit} style={{ textAlign: 'left' }}>
              <div className="input-group" style={{ marginBottom: '2rem' }}>
                <label className="input-label">Email</label>
                <input type="email" className="input-field" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Verify Email</button>
            </form>
          </>
        )}

        {/* ── RESET PASSWORD ── */}
        {mode === 'reset' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--color-sunset)' }}>
              <KeyRound size={36} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Set New Password</h3>
            <p style={{ color: 'var(--color-sand)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              Resetting password for <strong>{email}</strong>
            </p>
            <form onSubmit={handleReset} style={{ textAlign: 'left' }}>
              <div className="input-group">
                <label className="input-label">New Password</label>
                <input type="password" className="input-field" placeholder="Min. 6 characters" value={newPass} onChange={e => setNewPass(e.target.value)} required />
              </div>
              <div className="input-group" style={{ marginBottom: '2rem' }}>
                <label className="input-label">Confirm Password</label>
                <input type="password" className="input-field" placeholder="Repeat new password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Update Password</button>
            </form>
          </>
        )}

      </div>
    </div>
  );
};

export default Auth;
