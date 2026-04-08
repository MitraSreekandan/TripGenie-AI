import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, DollarSign, Calendar } from 'lucide-react';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=1200';

const DestinationCard = ({ location, type, label, image, places, budgetPerDay, days, highlight, onSelect }) => {
  const navigate = useNavigate();
  const estimatedBudget = budgetPerDay && days > 0 ? budgetPerDay * days : null;

  const handleClick = () => {
    if (type !== 'destination') return;
    if (onSelect) {
      onSelect(location);
    } else {
      navigate(`/itinerary/${location.toLowerCase()}`);
    }
  };

  return (
    <div
      className="glass-panel"
      style={{
        padding: 0, overflow: 'hidden',
        cursor: type === 'destination' ? 'pointer' : 'default',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        border: highlight ? '1px solid var(--color-sunset)' : undefined,
      }}
      onClick={handleClick}
      onMouseEnter={e => {
        if (type === 'destination') {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
        }
      }}
      onMouseLeave={e => {
        if (type === 'destination') {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        }
      }}
    >
      {/* Image */}
      <div style={{ height: '180px', width: '100%', overflow: 'hidden', position: 'relative', borderBottom: '3px solid var(--color-sunset-light)' }}>
        <img src={image} alt={location} onError={(e) => e.target.src = FALLBACK_IMAGE} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        {highlight && (
          <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: 'var(--color-sunset)', borderRadius: 'var(--radius-full)', padding: '0.2rem 0.75rem', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.04em' }}>
            SURPRISE PICK
          </div>
        )}
        {estimatedBudget && (
          <div style={{ position: 'absolute', bottom: '0.75rem', right: '0.75rem', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)', borderRadius: 'var(--radius-full)', padding: '0.2rem 0.65rem', fontSize: '0.75rem', color: 'var(--color-sunset-light)', display: 'flex', alignItems: 'center', gap: '3px' }}>
            <DollarSign size={11} /> Est. {estimatedBudget.toLocaleString()}
          </div>
        )}
      </div>

      {/* Text */}
      <div style={{ padding: '1rem 1.25rem 1.25rem' }}>
        <h3 style={{ margin: '0 0 0.25rem', color: 'var(--color-sunset-light)', fontSize: '1.2rem' }}>{location}</h3>
        <p style={{ color: 'var(--color-sand)', fontSize: '0.85rem', margin: '0 0 0.75rem' }}>{label}</p>

        {/* Places to visit */}
        {places && places.length > 0 && (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.3rem', marginBottom: '0.75rem' }}>
            {places.slice(0, 4).map((p, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--color-sand)' }}>
                <MapPin size={12} color="var(--color-ocean-light)" style={{ flexShrink: 0 }} />
                {p}
              </li>
            ))}
            {places.length > 4 && (
              <li style={{ fontSize: '0.78rem', color: 'var(--color-ocean-light)', paddingLeft: '1.1rem' }}>+{places.length - 4} more places...</li>
            )}
          </ul>
        )}

        {/* Budget/days badge */}
        {budgetPerDay && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--color-sand)' }}>
            <DollarSign size={12} color="var(--color-sunset)" />
            <span>~${budgetPerDay}/day</span>
            {days > 0 && <span style={{ color: 'var(--color-ocean-light)' }}>· {days}-day total: <strong>${(budgetPerDay * days).toLocaleString()}</strong></span>}
          </div>
        )}
      </div>
    </div>
  );
};

export default DestinationCard;
