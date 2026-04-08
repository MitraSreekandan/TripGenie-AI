import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Map, Compass, Coffee, Music, TreePine } from 'lucide-react';
import BackHome from '../components/BackHome';

const Onboarding = () => {
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState({
    destinations: [],
    interests: [],
    budgetRange: 'Medium'
  });

  const handleInterestToggle = (interest) => {
    setPreferences(prev => {
      const interests = prev.interests.includes(interest) 
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('userPrefs', JSON.stringify(preferences));
    navigate('/dashboard');
  };

  const interestOptions = [
    { id: 'Food', icon: <Coffee size={20}/>, label: 'Restaurants & Food' },
    { id: 'Music', icon: <Music size={20}/>, label: 'Music & Culture' },
    { id: 'Nature', icon: <TreePine size={20}/>, label: 'Nature & Adventure' },
    { id: 'Landmarks', icon: <Map size={20}/>, label: 'Historical Landmarks' }
  ];

  return (
    <div className="main-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ maxWidth: '600px', width: '100%', marginBottom: '0.5rem' }}><BackHome /></div>
      <div className="glass-panel animate-fade-in" style={{ maxWidth: '600px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Compass size={40} color="var(--color-sunset-light)" style={{ marginBottom: '1rem' }} />
          <h2>Design Your Future Travels</h2>
          <p style={{ color: 'var(--color-sand)' }}>Tell the AI what you love to customize your recommendations.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group" style={{ marginBottom: '2rem' }}>
            <label className="input-label">Dream Destinations (Cities, Countries) - comma separated</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g., Paris, Switzerland, Tokyo"
              onChange={(e) => setPreferences({...preferences, destinations: e.target.value.split(',').map(s=>s.trim())})}
              required
            />
          </div>

          <div className="input-group" style={{ marginBottom: '2rem' }}>
            <label className="input-label" style={{ marginBottom: '1rem' }}>What's the vibe you're looking for?</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {interestOptions.map(opt => (
                <div 
                  key={opt.id}
                  onClick={() => handleInterestToggle(opt.id)}
                  className="glass-panel"
                  style={{ 
                    cursor: 'pointer',
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    border: preferences.interests.includes(opt.id) ? '2px solid var(--color-sunset-light)' : '1px solid var(--color-glass-border)',
                    background: preferences.interests.includes(opt.id) ? 'rgba(238, 155, 0, 0.1)' : 'var(--color-glass)'
                  }}
                >
                  <span style={{ color: preferences.interests.includes(opt.id) ? 'var(--color-sunset-light)' : 'var(--color-sand)' }}>
                    {opt.icon}
                  </span>
                  <span style={{ fontWeight: '500' }}>{opt.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: '2.5rem' }}>
            <label className="input-label">Budget Style</label>
            <select 
              className="input-field" 
              value={preferences.budgetRange}
              onChange={(e) => setPreferences({...preferences, budgetRange: e.target.value})}
              style={{ appearance: 'none' }}
            >
              <option value="Economy">Economy & Backpacking</option>
              <option value="Medium">Standard & Comfortable</option>
              <option value="Luxury">Luxury Resorts & Fine Dining</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Save Preferences & Enter Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
