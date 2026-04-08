import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, Star, Globe, Calendar, DollarSign, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import DestinationCard from '../components/DestinationCard';

const ALL_DESTINATIONS = [
  {
    name: 'Paris', label: 'France • Romance & Architecture', country: 'France', currency: 'EUR',
    image: 'https://images.unsplash.com/photo-1502602868246-3b1ad7eb3d05?auto=format&fit=crop&q=80&w=800',
    places: ['Eiffel Tower', 'Louvre Museum', 'Montmartre', 'Palace of Versailles', 'Seine River Cruise'],
    budgetPerDay: 250, highlights: ['Art & Culture', 'Fine Dining', 'Architecture', 'Fashion'],
  },
  {
    name: 'Barbados', label: 'Caribbean • Beaches & Relaxation', country: 'Caribbean', currency: 'BBD',
    image: 'https://images.unsplash.com/photo-1542152060-da8ccdb000e3?auto=format&fit=crop&q=80&w=800',
    places: ["Harrison's Cave", 'Crane Beach', 'Bridgetown Historic Area', 'Bottom Bay', 'Andromeda Botanic Gardens'],
    budgetPerDay: 180, highlights: ['Beaches', 'Rum Culture', 'Water Sports', 'Local Cuisine'],
  },
  {
    name: 'Switzerland', label: 'Europe • Mountains & Nature', country: 'Switzerland', currency: 'CHF',
    image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&q=80&w=800',
    places: ['Jungfraujoch', 'Lake Geneva', 'Matterhorn', 'Bern Old City', 'Lucerne Chapel Bridge'],
    budgetPerDay: 320, highlights: ['Mountains', 'Chocolate & Cheese', 'Skiing', 'Watches'],
  },
  {
    name: 'Tokyo', label: 'Japan • Culture & Tech', country: 'Japan', currency: 'JPY',
    image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&q=80&w=800',
    places: ['Shibuya Crossing', 'Senso-ji Temple', 'Shinjuku Gyoen', 'Tsukiji Market', 'Akihabara'],
    budgetPerDay: 200, highlights: ['Technology', 'Anime', 'Sushi', 'Cherry Blossoms'],
  },
  {
    name: 'New York', label: 'USA • City Life & Culture', country: 'USA', currency: 'USD',
    image: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&q=80&w=800',
    places: ['Central Park', 'Statue of Liberty', 'Times Square', 'Brooklyn Bridge', 'Metropolitan Museum'],
    budgetPerDay: 280, highlights: ['Broadway', 'Wall Street', 'Museums', 'Pizza'],
  },
  {
    name: 'Dubai', label: 'UAE • Luxury & Architecture', country: 'UAE', currency: 'AED',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=800',
    places: ['Burj Khalifa', 'Palm Jumeirah', 'Dubai Mall', 'Desert Safari', 'Gold Souk'],
    budgetPerDay: 350, highlights: ['Luxury', 'Shopping', 'Desert', 'Architecture'],
  },
];

const calcDays = (start, end) => {
  if (!start || !end) return 0;
  const diff = new Date(end) - new Date(start);
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [prefs, setPrefs] = useState({ destinations: [] });
  const [surpriseDest, setSurpriseDest] = useState(null);
  const [showDatePrompt, setShowDatePrompt] = useState(false);
  const [pendingSearch, setPendingSearch] = useState('');

  // Today's date for min value
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const savedPrefs = localStorage.getItem('userPrefs');
    if (savedPrefs) setPrefs(JSON.parse(savedPrefs));
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setPendingSearch(searchQuery.trim());
    setShowDatePrompt(true);
  };

  const handleDateConfirm = (e) => {
    e.preventDefault();
    const dest = pendingSearch.toLowerCase();
    navigate(`/itinerary/${dest}`, { state: { startDate, endDate } });
  };

  const handleCardNavToItinerary = (destName) => {
    setPendingSearch(destName);
    setShowDatePrompt(true);
  };

  const handleSurpriseMe = () => {
    const pick = ALL_DESTINATIONS[Math.floor(Math.random() * ALL_DESTINATIONS.length)];
    setSurpriseDest(pick);
  };

  const dreamDestNames = prefs.destinations.filter(Boolean).map(d => d.toLowerCase());
  const dreamMatches = ALL_DESTINATIONS.filter(d => dreamDestNames.includes(d.name.toLowerCase()));
  const unmatchedDreams = dreamDestNames
    .filter(d => !ALL_DESTINATIONS.find(a => a.name.toLowerCase() === d))
    .map(d => ({
      name: d.charAt(0).toUpperCase() + d.slice(1),
      label: 'Your Dream Destination',
      image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=800',
      budgetPerDay: 200,
    }));
  const allDreamCards = [...dreamMatches, ...unmatchedDreams];
  const otherDestinations = ALL_DESTINATIONS.filter(d => !dreamDestNames.includes(d.name.toLowerCase()));

  const days = calcDays(startDate, endDate);

  const cardGrid = (dests) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.75rem' }}>
      {dests.map((dest, idx) => (
        <DestinationCard
          key={idx}
          type="destination"
          location={dest.name}
          label={dest.label || dest.country}
          image={dest.image}
          places={dest.places}
          budgetPerDay={dest.budgetPerDay}
          days={days}
          onSelect={() => handleCardNavToItinerary(dest.name)}
        />
      ))}
    </div>
  );

  return (
    <div className="app-container">
      <Navbar />

      {/* Date Prompt Modal */}
      {showDatePrompt && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '1rem' }}>
          <div className="glass-panel-dark animate-fade-in" style={{ maxWidth: '480px', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <Calendar size={28} color="var(--color-sunset-light)" />
              <div>
                <h3 style={{ margin: 0 }}>Plan Your Trip to {pendingSearch}</h3>
                <p style={{ margin: 0, color: 'var(--color-sand)', fontSize: '0.875rem' }}>Set your travel window to get a personalised itinerary</p>
              </div>
            </div>
            <form onSubmit={handleDateConfirm}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label">Start Date</label>
                  <input type="date" className="input-field" required min={todayStr} value={startDate} onChange={e => setStartDate(e.target.value)} />
                </div>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label">End Date</label>
                  <input type="date" className="input-field" required min={startDate || todayStr} value={endDate} onChange={e => setEndDate(e.target.value)} />
                </div>
              </div>
              {days > 0 && (
                <div style={{ background: 'rgba(238,155,0,0.1)', border: '1px solid rgba(238,155,0,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-sand)', fontSize: '0.875rem' }}>
                    <Clock size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                    {days} day{days !== 1 ? 's' : ''} trip
                  </span>
                  {(() => {
                    const match = ALL_DESTINATIONS.find(d => d.name.toLowerCase() === pendingSearch.toLowerCase());
                    if (match) return (
                      <span style={{ color: 'var(--color-sunset-light)', fontWeight: '600', fontSize: '0.875rem' }}>
                        <DollarSign size={14} style={{ verticalAlign: 'middle' }} />
                        Est. {match.currency} {(match.budgetPerDay * days).toLocaleString()}
                      </span>
                    );
                  })()}
                </div>
              )}
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>View Plan →</button>
                <button type="button" onClick={() => { setShowDatePrompt(false); setStartDate(''); setEndDate(''); }} className="btn btn-outline" style={{ flex: 1 }}>Skip</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="main-content" style={{ padding: '2rem 1rem 4rem' }}>
        {/* Hero Search */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '0.75rem', background: 'linear-gradient(to right, var(--color-sunset-light), var(--color-sunset-glow))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Where to next?
          </h1>
          <p style={{ color: 'var(--color-sand)', fontSize: '1.1rem', marginBottom: '2rem' }}>
            Enter a dream destination — we'll build an itinerary tailored to your exact travel dates.
          </p>

          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '1rem', maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-sand)' }} size={20} />
              <input
                type="text"
                className="input-field"
                placeholder="Any city, country, or state..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '3rem' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0 2rem', whiteSpace: 'nowrap' }}>Plan Trip</button>
          </form>

          {/* Quick date strip below search */}
          {days > 0 && (
            <div style={{ marginTop: '1rem', display: 'inline-flex', gap: '1rem', alignItems: 'center', background: 'rgba(238,155,0,0.08)', borderRadius: 'var(--radius-full)', padding: '0.35rem 1.25rem', border: '1px solid rgba(238,155,0,0.2)' }}>
              <Clock size={14} color="var(--color-sunset-light)" />
              <span style={{ fontSize: '0.85rem', color: 'var(--color-sand)' }}>{startDate} → {endDate} · <strong style={{ color: 'var(--color-sunset-light)' }}>{days} days</strong></span>
            </div>
          )}
        </div>

        {/* SECTION 1: Dream Destinations */}
        {allDreamCards.length > 0 && (
          <section style={{ marginBottom: '3.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <Star size={22} color="var(--color-sunset-light)" />
              <h2 style={{ margin: 0 }}>Your Dream Destinations</h2>
              <span style={{ background: 'rgba(238,155,0,0.15)', color: 'var(--color-sunset-light)', borderRadius: 'var(--radius-full)', padding: '0.2rem 0.75rem', fontSize: '0.8rem', fontWeight: '600' }}>PRIORITY PLAN</span>
            </div>
            {cardGrid(allDreamCards)}
          </section>
        )}

        {/* SECTION 2: Other Destinations */}
        <section style={{ marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Globe size={22} color="var(--color-ocean-light)" />
            <h2 style={{ margin: 0 }}>Explore Other Destinations</h2>
          </div>
          {cardGrid(otherDestinations)}
        </section>

        {/* SECTION 3: Surprise Plan */}
        <section>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h2>✨ Surprise Plan</h2>
            <p style={{ color: 'var(--color-sand)' }}>Get a fully curated itinerary for a trending location — no input needed.</p>
          </div>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <button onClick={handleSurpriseMe} className="btn" style={{ background: 'rgba(238,155,0,0.15)', border: '1px solid var(--color-sunset)', color: 'var(--color-sunset-glow)', padding: '0.85rem 2.5rem', fontSize: '1rem' }}>
              <Sparkles size={20} /> Surprise Me!
            </button>
          </div>
          {surpriseDest && (
            <div className="animate-fade-in">
              <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                <DestinationCard
                  type="destination"
                  location={surpriseDest.name}
                  label={surpriseDest.label}
                  image={surpriseDest.image}
                  places={surpriseDest.places}
                  budgetPerDay={surpriseDest.budgetPerDay}
                  days={days}
                  highlight
                  onSelect={() => handleCardNavToItinerary(surpriseDest.name)}
                />
              </div>
              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <button onClick={() => handleCardNavToItinerary(surpriseDest.name)} className="btn btn-primary">
                  View Full Itinerary for {surpriseDest.name}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
