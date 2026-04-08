import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Map, Cloud, Sun, CloudRain, CloudSnow, AlertTriangle, CloudSun, CloudLightning } from 'lucide-react';


// Fix Leaflet's default icon paths issue with React
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const landmarkIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Weather data per destination (simulated)
const DEST_WEATHER = {
  paris:       { condition: 'Partly Cloudy', temp: '14°C', alert: null,
    forecast: [{ time: 'Now', icon: <CloudSun size={26} className="animate-float" color="#fbbf24"/>, temp: '14°C' }, { time: '+1h', icon: <CloudSun size={26} className="animate-float" color="#fbbf24"/>, temp: '13°C' }, { time: '+2h', icon: <CloudRain size={26} className="animate-float" color="#94d2bd"/>, temp: '12°C' }] },
  barbados:    { condition: 'Tropical Storm Watch ⚠️', temp: '28°C', alert: 'Avoid beach areas tonight.',
    forecast: [{ time: 'Now', icon: <CloudLightning size={26} className="animate-pulse-alert" color="#fbbf24"/>, temp: '28°C' }, { time: '+1h', icon: <CloudLightning size={26} className="animate-pulse-alert" color="#fbbf24"/>, temp: '27°C' }, { time: '+2h', icon: <CloudRain size={26} className="animate-float" color="#94d2bd"/>, temp: '27°C' }] },
  switzerland: { condition: 'Heavy Snowfall ❄️', temp: '-4°C', alert: 'Road delays above 1800m.',
    forecast: [{ time: 'Now', icon: <CloudSnow size={26} className="animate-float" color="#ffffff"/>, temp: '-4°C' }, { time: '+1h', icon: <CloudSnow size={26} className="animate-float" color="#ffffff"/>, temp: '-5°C' }, { time: '+2h', icon: <CloudSnow size={26} className="animate-float" color="#ffffff"/>, temp: '-6°C' }] },
  tokyo:       { condition: 'Clear', temp: '16°C', alert: null,
    forecast: [{ time: 'Now', icon: <Sun size={26} className="animate-spin-slow" color="#ee9b00"/>, temp: '16°C' }, { time: '+1h', icon: <CloudSun size={26} className="animate-float" color="#fbbf24"/>, temp: '15°C' }, { time: '+2h', icon: <CloudSun size={26} className="animate-float" color="#fbbf24"/>, temp: '15°C' }] },
  dubai:       { condition: 'Sunny', temp: '32°C', alert: null,
    forecast: [{ time: 'Now', icon: <Sun size={26} className="animate-spin-slow" color="#ee9b00"/>, temp: '32°C' }, { time: '+1h', icon: <Sun size={26} className="animate-spin-slow" color="#ee9b00"/>, temp: '33°C' }, { time: '+2h', icon: <CloudSun size={26} className="animate-float" color="#fbbf24"/>, temp: '33°C' }] },
  'new york':  { condition: 'Partly Cloudy', temp: '12°C', alert: null,
    forecast: [{ time: 'Now', icon: <CloudSun size={26} className="animate-float" color="#fbbf24"/>, temp: '12°C' }, { time: '+1h', icon: <CloudSun size={26} className="animate-float" color="#fbbf24"/>, temp: '11°C' }, { time: '+2h', icon: <CloudRain size={26} className="animate-float" color="#94d2bd"/>, temp: '10°C' }] },
};

const MapTracker = ({ destination, items }) => {
  const cityCoordinates = {
    paris:       { lat: 48.8566, lng: 2.3522 },
    barbados:    { lat: 13.1939, lng: -59.5432 },
    switzerland: { lat: 46.8182, lng: 8.2275 },
    tokyo:       { lat: 35.6762, lng: 139.6503 },
    dubai:       { lat: 25.2048, lng: 55.2708 },
    'new york':  { lat: 40.7128, lng: -74.0060 },
  };

  const centerKey = typeof destination === 'string' ? destination.toLowerCase() : '';
  const mapCenter = cityCoordinates[centerKey] || { lat: 51.5074, lng: -0.1278 };
  const weather = DEST_WEATHER[centerKey] || { condition: 'Clear', temp: '20°C', alert: null, forecast: [] };

  const [userPos, setUserPos] = useState({ lat: mapCenter.lat - 0.005, lng: mapCenter.lng - 0.005 });
  const [showForecast, setShowForecast] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setUserPos(prev => ({
        lat: prev.lat + (Math.random() - 0.2) * 0.001,
        lng: prev.lng + (Math.random() - 0.2) * 0.001
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const landmarks = items?.map((item, idx) => ({
    ...item,
    lat: mapCenter.lat + (Math.sin(idx) * 0.015),
    lng: mapCenter.lng + (Math.cos(idx) * 0.015)
  })) || [];

  const hasAlert = !!weather.alert;

  // Weather icon for the header widget
  const WeatherIcon = hasAlert ? AlertTriangle : weather.condition.includes('Snow') ? CloudSnow : weather.condition.includes('Rain') || weather.condition.includes('Storm') ? CloudRain : weather.condition.includes('Cloud') ? Cloud : Sun;

  return (
    <div className="glass-panel" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Header row */}
      <div style={{ padding: '0.9rem 1.25rem', background: 'var(--color-ocean-deep)', borderBottom: '1px solid var(--color-glass-border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Map size={20} color="var(--color-sunset-light)" />
        <h3 style={{ margin: 0, fontSize: '1.1rem', flex: 1 }}>Real-Time Trip Tracking</h3>

        {/* Weather Now Widget */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowForecast(s => !s)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              background: hasAlert ? 'rgba(251,191,36,0.15)' : 'rgba(255,255,255,0.07)',
              border: `1px solid ${hasAlert ? 'rgba(251,191,36,0.5)' : 'rgba(255,255,255,0.15)'}`,
              borderRadius: 'var(--radius-full)', padding: '0.35rem 0.85rem',
              cursor: 'pointer', fontSize: '0.8rem', color: hasAlert ? '#fbbf24' : 'var(--color-sand)',
              transition: 'background 0.2s'
            }}
            title="Click for 3-hour forecast"
          >
            <WeatherIcon size={16} className={hasAlert ? "animate-pulse-alert" : weather.condition.includes('Sunny') || weather.condition === 'Clear' ? "animate-spin-slow" : "animate-float"} color={hasAlert ? '#fbbf24' : 'var(--color-sunset-light)'} />
            <span style={{ fontWeight: '600' }}>{weather.temp}</span>
            <span style={{ opacity: 0.8 }}>{weather.condition.split(' ')[0]}</span>
          </button>

          {/* 3-hour Forecast Dropdown */}
          {showForecast && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 1000,
              background: 'rgba(0,15,22,0.97)', backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255,255,255,0.12)', borderRadius: 'var(--radius-md)',
              padding: '1rem', minWidth: '220px', boxShadow: '0 8px 24px rgba(0,0,0,0.6)'
            }}>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: 'var(--color-sand)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                3-Hour Forecast · {destination}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between' }}>
                {weather.forecast.map((f, i) => (
                  <div key={i} style={{ textAlign: 'center', flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.4rem' }}>
                    <p style={{ margin: '0 0 0.25rem', fontSize: '0.72rem', color: 'var(--color-sand)' }}>{f.time}</p>
                    <p style={{ margin: '0 0 0.25rem', fontSize: '1.3rem' }}>{f.icon}</p>
                    <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: '600', color: 'var(--color-sunset-light)' }}>{f.temp}</p>
                  </div>
                ))}
              </div>
              {hasAlert && (
                <div style={{ marginTop: '0.75rem', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: '#fbbf24', display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
                  <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: '1px' }} /> {weather.alert}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Map */}
      <div style={{ height: '400px' }}>
        <MapContainer center={[mapCenter.lat, mapCenter.lng]} zoom={13} style={{ height: '100%', width: '100%', zIndex: 1 }}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />

          {/* User Location marker */}
          <Marker position={[userPos.lat, userPos.lng]} icon={userIcon}>
            <Popup><strong>You are here</strong><br />In transit...</Popup>
          </Marker>

          {/* Weather marker at destination centre */}
          <Marker position={[mapCenter.lat, mapCenter.lng]}>
            <Popup>
              <div style={{ minWidth: '160px' }}>
                <strong>🌤️ Weather Now — {destination}</strong><br />
                <span>🌡️ {weather.temp} · {weather.condition}</span><br />
                {weather.forecast.map((f, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginTop: '4px' }}>
                    <span style={{ color: '#666', fontSize: '0.8em' }}>{f.time}</span>
                    <span>{f.icon}</span>
                    <span style={{ fontWeight: '600', fontSize: '0.8em' }}>{f.temp}</span>
                  </div>
                ))}
                {weather.alert && <p style={{ color: '#c00', marginTop: '6px', fontSize: '0.75em' }}>⚠️ {weather.alert}</p>}
              </div>
            </Popup>
          </Marker>

          {/* Landmarks Markers */}
          {landmarks.map(lm => (
            <Marker key={lm.id} position={[lm.lat, lm.lng]} icon={landmarkIcon}>
              <Popup><strong>{lm.name}</strong><br />{lm.desc}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapTracker;
