import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BackHome from '../components/BackHome';
import { Map, Plus, Plane, Clock, CheckCircle, Trash2, Calendar, TrendingDown, TrendingUp } from 'lucide-react';

const JOURNEY_KEY = 'tripGenieJourneys';
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=1200';

const getJourneys = (userEmail) => {
  let all = JSON.parse(localStorage.getItem(JOURNEY_KEY));
  if (!all) {
    const oldAll = JSON.parse(localStorage.getItem('silverConkiesJourneys') || '{}');
    if (Object.keys(oldAll).length > 0) {
      localStorage.setItem(JOURNEY_KEY, JSON.stringify(oldAll));
      all = oldAll;
    } else {
      all = {};
    }
  }
  return all[userEmail] || [];
};

const saveJourneys = (userEmail, journeys) => {
  const all = JSON.parse(localStorage.getItem(JOURNEY_KEY) || '{}');
  all[userEmail] = journeys;
  localStorage.setItem(JOURNEY_KEY, JSON.stringify(all));
};

const DEST_IMAGES = {
  paris: 'https://images.unsplash.com/photo-1502602868246-3b1ad7eb3d05?auto=format&fit=crop&q=80&w=600',
  barbados: 'https://images.unsplash.com/photo-1542152060-da8ccdb000e3?auto=format&fit=crop&q=80&w=600',
  switzerland: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&q=80&w=600',
  tokyo: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&q=80&w=600',
  dubai: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=600',
  'new york': 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&q=80&w=600',
};
const getImg = (dest) => DEST_IMAGES[dest?.toLowerCase()] || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=600';

const Journeys = () => {
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem('user') || '{}');
  const userEmail = userData.email;

  const [journeys, setJourneys] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ destination: '', startDate: '', endDate: '', estimatedBudget: '', currency: 'USD', notes: '' });
  const [activeTab, setActiveTab] = useState('active');

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  // Auto-archive logic: mark trips completed when end date passed
  const runAutoArchive = useCallback((trips) => {
    let changed = false;
    const updated = trips.map(j => {
      const ended = new Date(j.endDate) < now;
      if (!j.completed && ended) {
        changed = true;
        return { ...j, completed: true, autoArchived: true, archivedAt: now.toISOString() };
      }
      return j;
    });
    return { updated, changed };
  }, []); // eslint-disable-line

  useEffect(() => {
    if (!userEmail) return;
    const loaded = getJourneys(userEmail);
    const { updated, changed } = runAutoArchive(loaded);
    if (changed) saveJourneys(userEmail, updated);
    setJourneys(updated);

    // Poll every 60s for auto-archive
    const interval = setInterval(() => {
      const fresh = getJourneys(userEmail);
      const { updated: u2, changed: c2 } = runAutoArchive(fresh);
      if (c2) { saveJourneys(userEmail, u2); setJourneys(u2); }
    }, 60000);
    return () => clearInterval(interval);
  }, [userEmail, runAutoArchive]);

  const persist = (next) => { setJourneys(next); saveJourneys(userEmail, next); };

  const handleAdd = (e) => {
    e.preventDefault();
    const endDate = new Date(form.endDate);
    const trip = {
      id: Date.now(),
      destination: form.destination,
      startDate: form.startDate,
      endDate: form.endDate,
      estimatedBudget: parseFloat(form.estimatedBudget) || 0,
      currency: form.currency,
      notes: form.notes,
      spending: { Food: 0, Accommodation: 0, Activities: 0, Transport: 0, Other: 0 },
      completed: endDate < now,
    };
    persist([...journeys, trip]);
    setForm({ destination: '', startDate: '', endDate: '', estimatedBudget: '', currency: 'USD', notes: '' });
    setShowAdd(false);
    if (trip.completed) setActiveTab('completed'); else setActiveTab('active');
  };

  const deleteJourney = (id) => persist(journeys.filter(j => j.id !== id));
  const markComplete = (id) => persist(journeys.map(j => j.id === id ? { ...j, completed: true, archivedAt: new Date().toISOString() } : j));
  const updateSpending = (id, cat, val) => {
    persist(journeys.map(j => j.id === id ? { ...j, spending: { ...j.spending, [cat]: parseFloat(val) || 0 } } : j));
  };

  const activeList = journeys.filter(j => !j.completed && new Date(j.endDate) >= now);
  const completedList = journeys.filter(j => j.completed || new Date(j.endDate) < now);
  const display = activeTab === 'active' ? activeList : completedList;

  const TripCard = ({ trip }) => {
    const totalSpent = Object.values(trip.spending).reduce((a, b) => a + b, 0);
    const variation = trip.estimatedBudget - totalSpent;
    const endDateObj = new Date(trip.endDate);
    const isActive = !trip.completed && endDateObj >= now;
    const daysLeft = Math.max(0, Math.ceil((endDateObj - now) / (1000 * 60 * 60 * 24)));
    const totalDays = trip.startDate && trip.endDate
      ? Math.ceil((endDateObj - new Date(trip.startDate)) / (1000 * 60 * 60 * 24))
      : 0;

    return (
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        {/* Image header */}
        <div style={{ position: 'relative', height: '150px', borderBottom: '3px solid var(--color-ocean-light)' }}>
          <img src={getImg(trip.destination)} alt={trip.destination} onError={(e) => e.target.src = FALLBACK_IMAGE} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,18,25,0.9) 30%, transparent)' }} />
          <div style={{ position: 'absolute', bottom: '0.75rem', left: '1rem', right: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <h3 style={{ margin: '0 0 0.2rem', textTransform: 'capitalize', fontSize: '1.2rem' }}>{trip.destination}</h3>
              <p style={{ margin: 0, color: 'var(--color-sand)', fontSize: '0.78rem' }}>
                <Calendar size={11} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                {trip.startDate} → {trip.endDate} {totalDays > 0 && `(${totalDays} days)`}
              </p>
            </div>
            {isActive && (
              <div style={{ background: '#4ade80', color: '#001219', borderRadius: 'var(--radius-full)', padding: '0.2rem 0.6rem', fontSize: '0.7rem', fontWeight: '700', textAlign: 'center' }}>
                LIVE<br/>{daysLeft}d left
              </div>
            )}
            {trip.completed && (
              <div style={{ background: trip.autoArchived ? 'rgba(0,163,150,0.8)' : 'rgba(148,163,184,0.7)', borderRadius: 'var(--radius-full)', padding: '0.2rem 0.6rem', fontSize: '0.7rem', fontWeight: '700' }}>
                {trip.autoArchived ? 'AUTO-ARCHIVED' : 'COMPLETED'}
              </div>
            )}
          </div>
        </div>

        <div style={{ padding: '1rem 1.25rem' }}>
          {/* Budget summary row */}
          <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', gap: '0.5rem' }}>
            {[
              { label: 'Estimated', value: `${trip.currency} ${trip.estimatedBudget.toLocaleString()}`, color: 'var(--color-sunset-light)' },
              { label: 'Spent', value: `${trip.currency} ${totalSpent.toLocaleString()}`, color: 'var(--color-ocean-light)' },
              { label: variation >= 0 ? 'Under by' : 'Over by', value: `${trip.currency} ${Math.abs(variation).toLocaleString()}`, color: variation >= 0 ? '#4ade80' : '#f87171' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <p style={{ margin: '0 0 0.1rem', fontSize: '0.7rem', color: 'var(--color-sand)' }}>{label}</p>
                <p style={{ margin: 0, fontWeight: '700', color, fontSize: '0.85rem' }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Expense logger for active trips */}
          {isActive && (
            <details style={{ marginBottom: '1rem' }} open>
              <summary style={{ cursor: 'pointer', color: 'var(--color-sunset-light)', fontSize: '0.875rem', marginBottom: '0.75rem', userSelect: 'none' }}>
                📊 Log Real-Time Expenses
              </summary>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                {Object.keys(trip.spending).map(cat => (
                  <div key={cat}>
                    <label style={{ fontSize: '0.72rem', color: 'var(--color-sand)', display: 'block', marginBottom: '0.2rem' }}>{cat}</label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '0.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-sand)', fontSize: '0.75rem' }}>{trip.currency}</span>
                      <input type="number" className="input-field" style={{ padding: '0.4rem 0.5rem 0.4rem 2rem', fontSize: '0.85rem' }}
                        value={trip.spending[cat]} onChange={e => updateSpending(trip.id, cat, e.target.value)} />
                    </div>
                  </div>
                ))}
              </div>
            </details>
          )}

          {/* Final report for completed */}
          {!isActive && (
            <div style={{ background: 'rgba(0,163,150,0.06)', border: '1px solid rgba(0,163,150,0.2)', borderRadius: 'var(--radius-sm)', padding: '0.9rem', marginBottom: '1rem', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {variation >= 0 ? <TrendingDown size={16} color="#4ade80" /> : <TrendingUp size={16} color="#f87171" />}
                <strong style={{ color: variation >= 0 ? '#4ade80' : '#f87171' }}>
                  Final Report: {variation >= 0 ? 'Under Budget' : 'Over Budget'} by {trip.currency} {Math.abs(variation).toLocaleString()}
                </strong>
              </div>
              {Object.entries(trip.spending).map(([cat, val]) => (
                <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color: 'var(--color-sand)' }}>{cat}</span>
                  <span style={{ fontWeight: '500' }}>{trip.currency} {val}</span>
                </div>
              ))}
              {trip.autoArchived && (
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.72rem', color: 'var(--color-sand)', opacity: 0.7 }}>
                  Auto-archived on {new Date(trip.archivedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={() => navigate(`/itinerary/${trip.destination.toLowerCase()}`)} className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem', flex: 1 }}>
              <Map size={14} /> View Plan
            </button>
            {isActive && (
              <button onClick={() => markComplete(trip.id)} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
                <CheckCircle size={14} /> Mark Done
              </button>
            )}
            <button onClick={() => deleteJourney(trip.id)} className="btn" style={{ fontSize: '0.8rem', padding: '0.5rem 0.75rem', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171' }}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="app-container">
      <Navbar />
      <div className="main-content" style={{ padding: '1rem 1rem 4rem' }}>
        <BackHome />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Map size={36} color="var(--color-sunset-light)" />
              <h1 style={{ margin: 0 }}>My Journeys</h1>
            </div>
            <p style={{ color: 'var(--color-sand)', marginTop: '0.5rem', fontSize: '0.9rem' }}>
              Trips auto-archive when their end date passes. Log expenses in real-time during active trips.
            </p>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn btn-primary">
            <Plus size={18} /> Plan a New Trip
          </button>
        </div>

        {/* Add Trip Modal */}
        {showAdd && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
            <div className="glass-panel-dark" style={{ maxWidth: '520px', width: '100%', maxHeight: '92vh', overflowY: 'auto' }}>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plane size={20} color="var(--color-sunset-light)" /> Plan a New Journey
              </h3>
              <form onSubmit={handleAdd}>
                <div className="input-group">
                  <label className="input-label">Destination</label>
                  <input type="text" className="input-field" placeholder="e.g. Paris, Barbados, Tokyo" required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Start Date & Time</label>
                    <input type="datetime-local" className="input-field" required min={todayStr + 'T00:00'} value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">End Date & Time</label>
                    <input type="datetime-local" className="input-field" required min={form.startDate || todayStr + 'T00:00'} value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Estimated Budget</label>
                    <input type="number" className="input-field" placeholder="e.g. 3000" value={form.estimatedBudget} onChange={e => setForm({ ...form, estimatedBudget: e.target.value })} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Currency</label>
                    <input type="text" className="input-field" placeholder="USD" value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value.toUpperCase().slice(0, 3) })} />
                  </div>
                </div>
                <div className="input-group" style={{ marginBottom: '2rem' }}>
                  <label className="input-label">Notes (optional)</label>
                  <input type="text" className="input-field" placeholder="e.g. Honeymoon, family vacation..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Journey</button>
                  <button type="button" onClick={() => setShowAdd(false)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tab Switcher */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', padding: '4px', maxWidth: '440px', marginBottom: '2rem' }}>
          {[
            ['active', Clock, 'Currently Happening', activeList.length],
            ['completed', CheckCircle, 'Completed Plans', completedList.length],
          ].map(([key, Icon, label, count]) => (
            <button key={key} onClick={() => setActiveTab(key)} className="btn" style={{ flex: 1, borderRadius: 'var(--radius-full)', padding: '0.6rem 1rem', fontSize: '0.85rem', gap: '0.4rem', background: activeTab === key ? 'linear-gradient(135deg, var(--color-sunset), var(--color-sunset-light))' : 'transparent', color: activeTab === key ? 'white' : 'var(--color-sand)', border: 'none', fontWeight: activeTab === key ? '600' : '400' }}>
              <Icon size={14} /> {label}
              <span style={{ background: activeTab === key ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)', borderRadius: '99px', padding: '0 0.4rem', fontSize: '0.73rem', marginLeft: '0.2rem' }}>{count}</span>
            </button>
          ))}
        </div>

        {display.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <Map size={48} color="var(--color-sand)" style={{ marginBottom: '1rem', opacity: 0.4 }} />
            <h3 style={{ color: 'var(--color-sand)', fontWeight: '400' }}>
              {activeTab === 'active' ? 'No active trips right now.' : 'No completed journeys yet.'}
            </h3>
            <p style={{ color: 'var(--color-sand)', opacity: 0.6, fontSize: '0.9rem' }}>
              {activeTab === 'active' ? 'Plan your next adventure!' : 'Completed trips will appear here automatically when their end date passes.'}
            </p>
            <button onClick={() => setShowAdd(true)} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
              <Plus size={16} /> Plan a New Trip
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.75rem' }}>
            {display.map(trip => <TripCard key={trip.id} trip={trip} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Journeys;
