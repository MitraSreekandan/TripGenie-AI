import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import MapTracker from '../components/MapTracker';
import BackHome from '../components/BackHome';
import { Plane, Building, MapPin, Coffee, Music, X, Calendar, DollarSign, BookOpen } from 'lucide-react';


// Helper: extract numeric price for sorting (High to Low)
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=1200';

const parsePrice = (str) => {
  const m = str.match(/\$[\d,]+/);
  return m ? parseInt(m[0].replace(/[^\d]/g, ''), 10) : 0;
};

const mockCityData = {
  paris: {
    name: 'Paris', country: 'France',
    currency: 'EUR',
    image: 'https://images.unsplash.com/photo-1502602868246-3b1ad7eb3d05?auto=format&fit=crop&q=80&w=1200',
    flights: [
      { label: 'Air France - AF123', price: '$650' },
      { label: 'Delta - DL90', price: '$520' },
      { label: 'British Airways - BA400', price: '$480' },
      { label: 'EasyJet - EJ55', price: '$310' },
    ],
    resorts: [
      { name: 'Ritz Paris', rating: '5.0', price: '$1200/night', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400' },
      { name: 'Le Meurice', rating: '4.8', price: '$950/night', image: 'https://images.unsplash.com/photo-1551882547-ff40c0d12224?auto=format&fit=crop&q=80&w=400' },
      { name: 'Hotel de Crillon', rating: '4.9', price: '$1100/night', image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&q=80&w=400' },
      { name: 'ibis Paris Tour Eiffel', rating: '4.0', price: '$180/night', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=400' },
    ],
    items: [
      { id: 1, type: 'food', name: 'Croissants & Café', desc: 'Fresh pastries at a local Seine-side bakery.', image: 'https://images.unsplash.com/photo-1509365465994-3e284ed9da64?auto=format&fit=crop&q=80&w=400' },
      { id: 2, type: 'food', name: 'Crêpes Suzette', desc: 'Classic French crepes near the Tuileries.', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=400' },
      { id: 3, type: 'landmark', name: 'Eiffel Tower', desc: 'Iconic iron lattice tower with sunset views.', image: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&q=80&w=400' },
      { id: 4, type: 'landmark', name: 'The Louvre', desc: "World's largest art museum, home of the Mona Lisa.", image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&q=80&w=400' },
      { id: 5, type: 'landmark', name: 'Notre-Dame Cathedral', desc: 'Gothic masterpiece on Île de la Cité.', image: 'https://images.unsplash.com/photo-1568792923760-d70635a89fdc?auto=format&fit=crop&q=80&w=400' },
      { id: 6, type: 'music', name: 'Jazz Club Étoile', desc: 'Intimate jazz club with craft cocktails.', image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=400' },
    ]
  },
  barbados: {
    name: 'Barbados', country: 'Caribbean',
    currency: 'BBD',
    image: 'https://images.unsplash.com/photo-1542152060-da8ccdb000e3?auto=format&fit=crop&q=80&w=1200',
    flights: [
      { label: 'American Airlines - AA50', price: '$820' },
      { label: 'JetBlue - JB12', price: '$610' },
      { label: 'Caribbean Airlines - BW22', price: '$540' },
      { label: 'Condor - DE99', price: '$290' },
    ],
    resorts: [
      { name: 'Sandy Lane', rating: '5.0', price: '$2000/night', image: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&q=80&w=400' },
      { name: 'The Crane Resort', rating: '4.7', price: '$650/night', image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&q=80&w=400' },
      { name: 'Cobblers Cove', rating: '4.6', price: '$450/night', image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=400' },
      { name: 'Island Inn Hotel', rating: '3.9', price: '$150/night', image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&q=80&w=400' },
    ],
    items: [
      { id: 1, type: 'food', name: 'Flying Fish & Cou-Cou', desc: 'Traditional Bajan national dish.', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400' },
      { id: 2, type: 'food', name: 'Pudding & Souse', desc: 'Saturday street food staple in Bridgetown.', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=400' },
      { id: 3, type: 'landmark', name: "Harrison's Cave", desc: 'Crystallized limestone cave with tram tours.', image: 'https://images.unsplash.com/photo-1579203672023-eb1467bdcdbd?auto=format&fit=crop&q=80&w=400' },
      { id: 4, type: 'landmark', name: 'Crane Beach', desc: 'Pink-sand beach on the southeast coast.', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400' },
      { id: 5, type: 'landmark', name: 'Bridgetown Historic Area', desc: 'UNESCO World Heritage Site colonial streets.', image: 'https://images.unsplash.com/photo-1566438480900-0609be27a4be?auto=format&fit=crop&q=80&w=400' },
      { id: 6, type: 'music', name: 'Calypso Lounge', desc: 'Live calypso and reggae beats nightly.', image: 'https://images.unsplash.com/photo-1533174000223-1144cb79199d?auto=format&fit=crop&q=80&w=400' },
    ]
  },
  switzerland: {
    name: 'Switzerland', country: 'Europe',
    currency: 'CHF',
    image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&q=80&w=1200',
    flights: [
      { label: 'Swiss International - LX200', price: '$920' },
      { label: 'Lufthansa - LH301', price: '$750' },
      { label: 'SWISS - LX88', price: '$670' },
      { label: 'EasyJet - EJ77', price: '$420' },
    ],
    resorts: [
      { name: 'Badrutt\'s Palace St. Moritz', rating: '5.0', price: '$1800/night', image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&q=80&w=400' },
      { name: 'Park Hotel Vitznau', rating: '4.9', price: '$1200/night', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400' },
      { name: 'Hotel Bellevue Palace Bern', rating: '4.7', price: '$600/night', image: 'https://images.unsplash.com/photo-1551882547-ff40c0d12224?auto=format&fit=crop&q=80&w=400' },
      { name: 'Ibis Zurich City West', rating: '3.9', price: '$160/night', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=400' },
    ],
    items: [
      { id: 1, type: 'food', name: 'Swiss Fondue', desc: 'Melted Gruyère fondue in a mountain chalet.', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400' },
      { id: 2, type: 'food', name: 'Rösti & Chocolate', desc: 'Potato rösti and world-class Swiss chocolates.', image: 'https://images.unsplash.com/photo-1606312619070-d48b4c1c1a37?auto=format&fit=crop&q=80&w=400' },
      { id: 3, type: 'landmark', name: 'Jungfraujoch', desc: 'Top of Europe at 3,454m — breathtaking views.', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=400' },
      { id: 4, type: 'landmark', name: 'Matterhorn, Zermatt', desc: 'Iconic pyramid-shaped peak of the Alps.', image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&q=80&w=400' },
      { id: 5, type: 'landmark', name: 'Lucerne Chapel Bridge', desc: '14th-century wooden bridge over Lake Lucerne.', image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&q=80&w=400' },
      { id: 6, type: 'music', name: 'Verbier Music Festival', desc: 'World-class classical music in the Alps.', image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=400' },
    ]
  },
  tokyo: {
    name: 'Tokyo', country: 'Japan',
    currency: 'JPY',
    image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&q=80&w=1200',
    flights: [
      { label: 'Japan Airlines - JL050', price: '$1100' },
      { label: 'ANA - NH201', price: '$980' },
      { label: 'Cathay Pacific - CX500', price: '$820' },
      { label: 'Korean Air - KE702', price: '$690' },
    ],
    resorts: [
      { name: 'Park Hyatt Tokyo', rating: '5.0', price: '$900/night', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400' },
      { name: 'The Ritz-Carlton Tokyo', rating: '4.9', price: '$750/night', image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&q=80&w=400' },
      { name: 'Cerulean Tower Tokyu Hotel', rating: '4.6', price: '$400/night', image: 'https://images.unsplash.com/photo-1551882547-ff40c0d12224?auto=format&fit=crop&q=80&w=400' },
      { name: 'APA Hotel Shinjuku', rating: '3.8', price: '$120/night', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=400' },
    ],
    items: [
      { id: 1, type: 'food', name: 'Ramen & Sushi', desc: 'Authentic tonkotsu ramen and Tsukiji sushi.', image: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&q=80&w=400' },
      { id: 2, type: 'food', name: 'Takoyaki & Tempura', desc: 'Street food staples at Asakusa market.', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=400' },
      { id: 3, type: 'landmark', name: 'Shibuya Crossing', desc: 'Busiest pedestrian crossing in the world.', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&q=80&w=400' },
      { id: 4, type: 'landmark', name: 'Senso-ji Temple', desc: 'Tokyo\'s oldest and most significant temple.', image: 'https://images.unsplash.com/photo-1570521462033-3015e76e7432?auto=format&fit=crop&q=80&w=400' },
      { id: 5, type: 'landmark', name: 'Shinjuku Gyoen', desc: 'Stunning cherry-blossom garden park.', image: 'https://images.unsplash.com/photo-1522309484453-e6e5d5ede22c?auto=format&fit=crop&q=80&w=400' },
      { id: 6, type: 'music', name: 'Akihabara Gaming Arcade', desc: 'Neon-lit arcades and karaoke in Electric Town.', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=400' },
    ]
  },
};

const getGenericData = (dest) => ({
  name: dest.charAt(0).toUpperCase() + dest.slice(1),
  country: 'Global Destination',
  currency: 'USD',
  image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=1200',
  flights: [
    { label: 'Global Air - GA1', price: '$900' },
    { label: 'SkyRoute - SR10', price: '$700' },
    { label: 'Budget Wings - BW55', price: '$400' },
  ],
  resorts: [
    { name: 'Grand Central Hotel', rating: '4.5', price: '$500/night', image: 'https://images.unsplash.com/photo-1542314831-c6a4d140e628?auto=format&fit=crop&q=80&w=400' },
    { name: 'City Inn', rating: '3.8', price: '$150/night', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=400' },
  ],
  items: [
    { id: 1, type: 'food', name: 'Local Delicacies', desc: 'Popular local street food.', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=400' },
    { id: 2, type: 'landmark', name: 'City Center Square', desc: 'Historical town square.', image: 'https://images.unsplash.com/photo-1444723121867-7a241cacace9?auto=format&fit=crop&q=80&w=400' },
    { id: 3, type: 'music', name: 'Downtown Venue', desc: 'Live local performances.', image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=400' },
  ]
});

const Itinerary = () => {
  const { destination } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { startDate, endDate } = location.state || {};
  const data = mockCityData[destination] || getGenericData(destination);

  const [filters, setFilters] = useState({ food: true, landmark: true, music: true });
  const [saved, setSaved] = useState(false);
  const toggleFilter = (type) => setFilters(prev => ({ ...prev, [type]: !prev[type] }));
  const filteredItems = data.items.filter(item => filters[item.type]);

  // Sort flights & resorts High → Low
  const sortedFlights = [...data.flights].sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
  const sortedResorts = [...data.resorts].sort((a, b) => parsePrice(b.price) - parsePrice(a.price));

  const calcDays = () => {
    if (!startDate || !endDate) return 0;
    return Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)));
  };
  const days = calcDays();

  // Budget estimates per day for known destinations
  const budgetPerDay = { paris: 250, barbados: 180, switzerland: 320, tokyo: 200, dubai: 350, 'new york': 280 };
  const perDay = budgetPerDay[destination] || 200;
  const totalEstimate = days > 0 ? perDay * days : null;

  const saveToJourneys = () => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const email = userData.email;
    if (!email) return;
    const key = 'tripGenieJourneys';
    const all = JSON.parse(localStorage.getItem(key) || '{}');
    const trips = all[email] || [];
    const now = new Date();
    const trip = {
      id: Date.now(),
      destination: data.name,
      startDate: startDate || now.toISOString().split('T')[0],
      endDate: endDate || now.toISOString().split('T')[0],
      estimatedBudget: totalEstimate || 0,
      currency: data.currency,
      notes: 'Saved from itinerary view',
      spending: { Food: 0, Accommodation: 0, Activities: 0, Transport: 0, Other: 0 },
      completed: endDate ? new Date(endDate) < now : false,
    };
    all[email] = [...trips, trip];
    localStorage.setItem(key, JSON.stringify(all));
    setSaved(true);
  };


  return (
    <div className="app-container">
      <Navbar />

      <div className="main-content" style={{ padding: '0 1rem 3rem' }}>
        <BackHome />

        {/* Header Image */}
        <div style={{ position: 'relative', height: '300px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '2rem', boxShadow: '0 8px 30px rgba(0,0,0,0.5)', borderBottom: '4px solid var(--color-sunset-light)' }}>
          <img src={data.image} alt={data.name} onError={(e) => e.target.src = FALLBACK_IMAGE} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '2rem', background: 'linear-gradient(to top, var(--color-ocean-deep), transparent)' }}>
            <h1 style={{ fontSize: '3rem', margin: 0 }}>{data.name}</h1>
            <p style={{ color: 'var(--color-sand)', fontSize: '1.25rem', margin: '0.25rem 0 0' }}>{data.country} • Local Currency: {data.currency}</p>
          </div>
        </div>

      {/* Trip timeline banner */}
        {(startDate || endDate) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', justifyContent: 'space-between', background: 'rgba(238,155,0,0.08)', border: '1px solid rgba(238,155,0,0.2)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1.25rem', marginBottom: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-sand)', fontSize: '0.9rem' }}>
              <Calendar size={16} color="var(--color-sunset-light)" />
              {startDate && endDate ? `${startDate} → ${endDate} · ` : ''}
              {days > 0 && <strong style={{ color: 'var(--color-sunset-light)' }}>{days}-Day Itinerary</strong>}
            </div>
            {totalEstimate && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-sand)', fontSize: '0.875rem' }}>
                <DollarSign size={14} color="var(--color-sunset-light)" />
                Budget Estimate: <strong style={{ color: 'var(--color-sunset-light)' }}>{data.currency} {totalEstimate.toLocaleString()}</strong>
              </div>
            )}
            <button onClick={saveToJourneys} disabled={saved} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 1rem', gap: '0.4rem', opacity: saved ? 0.6 : 1 }}>
              <BookOpen size={14} /> {saved ? '✓ Saved to My Journeys' : 'Save to My Journeys'}
            </button>
          </div>
        )}

        {/* Real-Time Map Tracker */}
        <div style={{ marginBottom: '3rem' }}>
          <MapTracker destination={data.name} items={filteredItems} />
        </div>

        {/* Flights & Hotels — Sorted High to Low */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
          {/* Flights */}
          <div className="glass-panel">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-sunset-light)', marginBottom: '1rem' }}>
              <Plane size={22} /> Available Flights
              <span style={{ fontSize: '0.7rem', color: 'var(--color-sand)', marginLeft: 'auto', fontWeight: '400' }}>sorted: High → Low</span>
            </h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {sortedFlights.map((f, i) => (
                <li key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--color-glass-border)' }}>
                  <span style={{ fontSize: '0.9rem' }}>{f.label}</span>
                  <span style={{ color: 'var(--color-sunset-light)', fontWeight: '600' }}>{f.price}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Hotels */}
          <div className="glass-panel">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-sunset-light)', marginBottom: '1rem' }}>
              <Building size={22} /> Hotels & Resorts
              <span style={{ fontSize: '0.7rem', color: 'var(--color-sand)', marginLeft: 'auto', fontWeight: '400' }}>sorted: High → Low</span>
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {sortedResorts.map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--color-glass-border)' }}>
                  <img src={r.image} alt={r.name} onError={(e) => e.target.src = FALLBACK_IMAGE} style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-sm)', objectFit: 'cover', flexShrink: 0, boxShadow: '0 4px 10px rgba(0,0,0,0.3)' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4 style={{ margin: '0 0 0.2rem', fontSize: '0.95rem' }}>{r.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-sand)' }}>⭐ {r.rating} • </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-sunset-light)', fontWeight: '600' }}>{r.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filters + Activities */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Tailor Your Experience</h2>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['food', 'landmark', 'music'].map(type => (
              <button
                key={type}
                onClick={() => toggleFilter(type)}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: filters[type] ? 'rgba(238, 155, 0, 0.2)' : 'transparent',
                  border: `1px solid ${filters[type] ? 'var(--color-sunset)' : 'var(--color-glass-border)'}`,
                  color: filters[type] ? 'var(--color-sunset-light)' : 'var(--color-sand)'
                }}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)} {filters[type] && <X size={14} />}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
          {filteredItems.map(item => (
            <div key={item.id} className="glass-panel" style={{ padding: 0, overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s', borderBottom: '3px solid var(--color-ocean-light)' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,163,150,0.2)' }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(0,0,0,0.3)' }}>
              <div style={{ height: '200px', width: '100%' }}>
                <img src={item.image} alt={item.name} onError={(e) => e.target.src = FALLBACK_IMAGE} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-sunset-light)', marginBottom: '0.5rem' }}>
                  {item.type === 'food' ? <Coffee size={18} /> : item.type === 'music' ? <Music size={18} /> : <MapPin size={18} />}
                  <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>{item.type}</span>
                </div>
                <h3 style={{ margin: '0 0 0.5rem 0' }}>{item.name}</h3>
                <p style={{ color: 'var(--color-sand)', fontSize: '0.9rem', margin: 0 }}>{item.desc}</p>
              </div>
            </div>
          ))}
          {filteredItems.length === 0 && (
            <p style={{ color: 'var(--color-sand)', gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
              No activities match your filters. Enable more categories above!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Itinerary;
