import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader, AlertTriangle, MapPin, Navigation } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ─── Knowledge Base ───────────────────────────────────────────────────────────
const DESTINATIONS = {
  paris: {
    country: 'France', currency: 'EUR',
    landmarks: ['Eiffel Tower', 'The Louvre', 'Notre-Dame Cathedral', 'Arc de Triomphe', 'Montmartre'],
    food: ['Croissants', 'Crêpes', 'French Onion Soup', 'Macarons'],
    tip: 'Best visited in spring (April–June). Metro is the fastest way to travel.',
    addresses: {
      'eiffel tower': { addr: 'Champ de Mars, 5 Av. Anatole France, 75007 Paris', lat: 48.8584, lng: 2.2945 },
      'louvre': { addr: 'Rue de Rivoli, 75001 Paris', lat: 48.8606, lng: 2.3376 },
      'notre-dame': { addr: '6 Parvis Notre-Dame - Pl. Jean-Paul II, 75004 Paris', lat: 48.8530, lng: 2.3499 },
    },
    dailyCosts: { food: 60, acc: 120, travel: 25 },
    weather: { condition: 'Partly Cloudy', temp: '14°C', alert: null },
  },
  barbados: {
    country: 'Caribbean', currency: 'BBD',
    landmarks: ["Harrison's Cave", 'Crane Beach', 'Bridgetown Historic Area', 'Bottom Bay'],
    food: ['Flying Fish & Cou-Cou', 'Pudding & Souse', 'Rum Punch'],
    tip: 'Visit November–May for dry weather. Try the local rum distilleries!',
    addresses: {
      "harrison's cave": { addr: "Welchman Hall, St. Thomas, Barbados", lat: 13.1683, lng: -59.5749 },
      'crane beach': { addr: 'Crane, St. Philip, Barbados', lat: 13.0849, lng: -59.4452 },
    },
    dailyCosts: { food: 80, acc: 180, travel: 40 },
    weather: { condition: 'Tropical Storm Watch ⚠️', temp: '28°C', alert: 'Tropical storm advisory in effect. Winds expected 60–80 km/h tonight. Avoid beach areas after 6 PM. Indoor alternatives: Barbados Museum, Limegrove Lifestyle Centre.' },
  },
  switzerland: {
    country: 'Europe', currency: 'CHF',
    landmarks: ['Jungfraujoch (Top of Europe)', 'Matterhorn', 'Lucerne Chapel Bridge', 'Lake Geneva'],
    food: ['Swiss Fondue', 'Rösti', 'Swiss Chocolate'],
    tip: 'Buy a Swiss Travel Pass for unlimited train travel.',
    addresses: {
      'matterhorn': { addr: 'Zermatt, 3920, Switzerland', lat: 45.9763, lng: 7.6586 },
      'jungfraujoch': { addr: 'Kleine Scheidegg, 3801 Grindelwald', lat: 46.5472, lng: 7.9713 },
      'chapel bridge': { addr: 'Kapellgasse 1, 6003 Lucerne', lat: 47.0517, lng: 8.3074 },
    },
    dailyCosts: { food: 70, acc: 150, travel: 45 },
    weather: { condition: 'Heavy Snowfall ❄️', temp: '-4°C at altitude', alert: 'Heavy snowfall alert above 1800m. Roads to Jungfraujoch may have delays. Warm alternate: Lucerne Museum of Art, Glacier Garden.' },
  },
  tokyo: {
    country: 'Japan', currency: 'JPY',
    landmarks: ['Shibuya Crossing', 'Senso-ji Temple', 'Shinjuku Gyoen', 'Akihabara', 'Mount Fuji (day trip)'],
    food: ['Ramen', 'Sushi', 'Takoyaki', 'Tempura'],
    tip: 'Get an IC card (Suica/Pasmo) for seamless subway travel.',
    addresses: {
      'shibuya crossing': { addr: '2-chōme-2, Dogenzaka, Shibuya City, Tokyo', lat: 35.6595, lng: 139.7004 },
      "senso-ji": { addr: '2-3-1 Asakusa, Taito City, Tokyo 111-0032', lat: 35.7148, lng: 139.7967 },
      'shinjuku gyoen': { addr: '11 Naitomachi, Shinjuku City, Tokyo 160-0014', lat: 35.6852, lng: 139.7100 },
    },
    dailyCosts: { food: 5000, acc: 12000, travel: 1200 },
    weather: { condition: 'Clear', temp: '16°C', alert: null },
  },
  dubai: {
    country: 'UAE', currency: 'AED',
    landmarks: ['Burj Khalifa', 'Palm Jumeirah', 'Dubai Mall', 'Desert Safari', 'Gold Souk'],
    food: ['Shawarma', 'Al Harees', 'Machboos'],
    tip: 'Book Burj Khalifa tickets in advance. Dress modestly in public areas.',
    addresses: {
      'burj khalifa': { addr: '1 Sheikh Mohammed bin Rashid Blvd, Downtown Dubai', lat: 25.1972, lng: 55.2744 },
      'dubai mall': { addr: 'Financial Centre Rd, Downtown Dubai', lat: 25.1985, lng: 55.2796 },
    },
    dailyCosts: { food: 150, acc: 400, travel: 80 },
    weather: { condition: 'Sunny', temp: '32°C', alert: null },
  },
  'new york': {
    country: 'USA', currency: 'USD',
    landmarks: ['Central Park', 'Statue of Liberty', 'Times Square', 'Metropolitan Museum of Art'],
    food: ['New York Pizza', 'Bagels', 'Hot Dogs', 'Cheesecake'],
    tip: 'Get a MetroCard for the subway. Visit the High Line for great city views.',
    addresses: {
      'central park': { addr: 'Central Park, New York, NY 10024', lat: 40.7851, lng: -73.9683 },
      'statue of liberty': { addr: 'Liberty Island, New York, NY 10004', lat: 40.6892, lng: -74.0445 },
      'times square': { addr: 'Manhattan, NY 10036', lat: 40.7580, lng: -73.9855 },
    },
    dailyCosts: { food: 70, acc: 220, travel: 20 },
    weather: { condition: 'Partly Cloudy', temp: '12°C', alert: null },
  },
};

const CURRENCY_HINTS = {
  eur: '1 EUR ≈ 90 INR • 1.08 USD', gbp: '1 GBP ≈ 107 INR • 1.27 USD',
  usd: '1 USD ≈ 83 INR', jpy: '100 JPY ≈ 55 INR',
  aed: '1 AED ≈ 22.7 INR', bbd: '1 BBD ≈ 30.8 INR', chf: '1 CHF ≈ 98 INR',
};

const greetWords = ['hello', 'hi', 'hey', 'good morning', 'good evening', 'howdy', 'hola'];
const helpWords = ['help', 'what can you do', 'commands', 'features', 'options'];

// Return a special message object { text, mapLink, weatherAlert, taxiInfo, addToItinerary }
function generateReply(text, navigate) {
  const t = text.toLowerCase().trim();

  // ── Greetings ──
  if (greetWords.some(w => t.includes(w))) {
    return { text: "Hey, fellow traveler! 👋 I am the TripGenie Assistant.\n\nI can help with:\n• **Destination info** — ask about any city\n• **Weather alerts** — e.g. *weather in Barbados*\n• **Where is [Place]** — exact address + map pin\n• **Currency** — e.g. *convert 500 INR to EUR*\n• **Navigation** — e.g. *open budget*, *go home*\n\nWhere are we heading today? ✈️" };
  }

  if (helpWords.some(w => t.includes(w))) {
    return { text: "Here's everything I can do:\n\n🌤️ **Weather**: *weather in Paris / Barbados storm alert*\n📍 **Locations**: *Where is the Eiffel Tower?*\n✈️ **Destinations**: ask about any city\n💱 **Currency**: *convert 500 INR to EUR*\n🗺️ **Navigate**: *open budget / journeys / profile / home*\n📊 **Budget tips**: *budget advice for Tokyo*" };
  }

  // ── Navigation ──
  if (t.includes('go to budget') || t.includes('open budget') || t.includes('budget planner')) {
    navigate('/budget');
    return { text: "Navigating you to the **Budget Planner** now! 💼" };
  }
  if (t.includes('go to currency') || t.includes('open currency') || t.includes('currency converter')) {
    navigate('/currency');
    return { text: "Opening the **Currency Converter** now! 💱" };
  }
  if ((t.includes('go home') || t.includes('dashboard') || t.includes('home')) && !t.includes('weather')) {
    navigate('/dashboard');
    return { text: "Taking you back **Home**! 🏠" };
  }
  if (t.includes('journeys') || t.includes('my trips') || t.includes('trip history')) {
    navigate('/journeys');
    return { text: "Opening your **My Journeys** timeline! 🗃️" };
  }
  if (t.includes('profile')) {
    navigate('/profile');
    return { text: "Opening your **Profile** page! 👤" };
  }

  // ── Weather queries ──
  if (t.match(/\b(weather|storm|rain|snow|temperature|forecast|climate|alert)\b/)) {
    for (const [dest, info] of Object.entries(DESTINATIONS)) {
      if (t.includes(dest)) {
        const w = info.weather;
        const alertBanner = w.alert
          ? `\n\n⚠️ **WEATHER ALERT:** ${w.alert}`
          : '\n\n✅ No active weather alerts. Conditions are good for travel!';
        return {
          text: `🌤️ **Current Weather in ${dest.charAt(0).toUpperCase() + dest.slice(1)}:**\n\n🌡️ ${w.temp} — ${w.condition}${alertBanner}`,
          weatherAlert: w.alert ? { dest, message: w.alert } : null
        };
      }
    }
    return { text: "I can give weather info for: **Paris, Barbados, Switzerland, Tokyo, Dubai, New York**.\n\nTry: *weather in Barbados* or *storm alert Tokyo*" };
  }

  // ── Where is [Place] ──
  const whereMatch = t.match(/where\s+is\s+(?:the\s+)?(.+?)(?:\?|$)/i);
  if (whereMatch || t.match(/\b(address|location of|find|directions to)\b/)) {
    const query = (whereMatch ? whereMatch[1] : t.replace(/address of|location of|find|directions to/, '')).trim();
    for (const [dest, info] of Object.entries(DESTINATIONS)) {
      if (info.addresses) {
        for (const [place, data] of Object.entries(info.addresses)) {
          if (query.toLowerCase().includes(place.toLowerCase()) || place.toLowerCase().includes(query.toLowerCase())) {
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${data.lat},${data.lng}`;
            return {
              text: `📍 **${place.replace(/\b\w/g, c => c.toUpperCase())}**\n\n📌 Address: ${data.addr}\n🌍 Coordinates: ${data.lat}°N, ${data.lng}°E`,
              mapLink: { label: place.replace(/\b\w/g, c => c.toUpperCase()), url: mapsUrl, addr: data.addr },
              destinationHint: dest
            };
          }
        }
      }
    }
    return { text: `I couldn't find the exact address for *"${query}"*.\n\nTry: *Where is the Eiffel Tower?* or *Where is Shibuya Crossing?*` };
  }

  // ── Currency conversions ──
  const convertMatch = t.match(/convert\s+([\d,.]+)\s*([a-z]{3})\s+(?:to\s+)?([a-z]{3})/i);
  if (convertMatch) {
    const [, amount, fromCur, toCur] = convertMatch;
    const hint = CURRENCY_HINTS[toCur.toLowerCase()] || CURRENCY_HINTS[fromCur.toLowerCase()];
    return {
      text: `Quick estimate: **${hint || 'check the live converter for accurate rates'}**\n\nFor ${amount} ${fromCur.toUpperCase()} → ${toCur.toUpperCase()}, open the full converter for live rates!`,
    };
  }

  if (t.match(/\b(currency|exchange rate|convert|rupee|dollar|euro|pound|yen)\b/)) {
    const currMatch = t.match(/\b(eur|gbp|usd|jpy|aed|bbd|chf|inr)\b/i);
    if (currMatch) {
      const hint = CURRENCY_HINTS[currMatch[1].toLowerCase()];
      return { text: hint ? `Exchange rate info:\n**${hint}**\n\nOpen the currency converter for live rates on 60+ currencies!` : "Try: *convert 500 INR to EUR*" };
    }
    return { text: "I can help with currency! Try:\n• *Convert 500 INR to EUR*\n• Or say *Open currency converter*! 💱" };
  }

  // ── Landmark / food general queries ──
  if (t.match(/\b(landmark|monument|attraction|sight|must see)\b/)) {
    for (const [dest, info] of Object.entries(DESTINATIONS)) {
      if (t.includes(dest)) {
        return { text: `🏛️ **Top landmarks in ${dest.charAt(0).toUpperCase() + dest.slice(1)}:**\n\n${info.landmarks.map((l, i) => `${i + 1}. ${l}`).join('\n')}\n\n💡 *${info.tip}*\n\nAsk *Where is [place]?* for its exact address and map!` };
      }
    }
    return { text: "I know landmarks for: Paris, Barbados, Switzerland, Tokyo, Dubai, and New York. Which city?" };
  }

  if (t.match(/\b(food|eat|cuisine|restaurant|dish|meal|local food)\b/)) {
    for (const [dest, info] of Object.entries(DESTINATIONS)) {
      if (t.includes(dest)) {
        return { text: `🍽️ **Must-try food in ${dest.charAt(0).toUpperCase() + dest.slice(1)}:**\n\n${info.food.map((f, i) => `${i + 1}. ${f}`).join('\n')}\n\nBon appétit! 🌟` };
      }
    }
    return { text: "I can recommend dishes for: Paris, Barbados, Switzerland, Tokyo, Dubai, New York!" };
  }

  // ── Budget advice ──
  const budgetDaysMatch = t.match(/(?:budget|cost|spend|tips|estimate)[\s\w]*(?:for\s+)?(\d+)\s*days?/i);
  if (budgetDaysMatch || t.match(/\b(budget|cost|spend|money|tips|estimate)\b/)) {
    const days = budgetDaysMatch ? parseInt(budgetDaysMatch[1], 10) : null;
    
    // Look for destination mention
    for (const [dest, info] of Object.entries(DESTINATIONS)) {
      if (t.includes(dest)) {
        if (days && info.dailyCosts) {
          const totalFood = info.dailyCosts.food * days;
          const totalAcc = info.dailyCosts.acc * days;
          const totalTravel = info.dailyCosts.travel * days;
          const total = totalFood + totalAcc + totalTravel;
          return {
            text: `💰 **Estimated Budget for ${days} days in ${dest.charAt(0).toUpperCase() + dest.slice(1)}**\n\nBased on typical spending:\n• **Food:** ${info.currency} ${totalFood.toLocaleString()}\n• **Accommodation:** ${info.currency} ${totalAcc.toLocaleString()}\n• **Travel:** ${info.currency} ${totalTravel.toLocaleString()}\n\n**Estimated Total:** ${info.currency} ${total.toLocaleString()}`,
            destinationHint: dest
          };
        } else if (info.dailyCosts) {
          return {
            text: `💰 **Daily Budget Tips for ${dest.charAt(0).toUpperCase() + dest.slice(1)}**\n\nTypical per-day costs:\n• **Food:** ${info.currency} ${info.dailyCosts.food}\n• **Accommodation:** ${info.currency} ${info.dailyCosts.acc}\n• **Travel:** ${info.currency} ${info.dailyCosts.travel}\n\n*Try asking: "What is the budget for 5 days in ${dest.charAt(0).toUpperCase() + dest.slice(1)}?"*`,
            destinationHint: dest
          };
        }
      }
    }
    
    return { text: "💰 **Budget Travel Tips:**\n\n1. **Book flights 6–8 weeks early**\n2. **Use local transit** to save money\n3. **Travel off-season** for 30–50% savings\n\n💡 *Try asking: \"Budget for 5 days in Paris\"*" };
  }

  // ── General destination info ──
  for (const [dest, info] of Object.entries(DESTINATIONS)) {
    if (t.includes(dest)) {
      const hasAlert = info.weather?.alert;
      return {
        text: `✈️ **${dest.charAt(0).toUpperCase() + dest.slice(1)}, ${info.country}**\n\n🏛️ **Top spots:** ${info.landmarks.slice(0, 3).join(', ')}\n🍽️ **Must-eat:** ${info.food.slice(0, 3).join(', ')}\n💱 **Currency:** ${info.currency}\n🌡️ **Weather:** ${info.weather.temp} — ${info.weather.condition}\n💡 **Tip:** ${info.tip}${hasAlert ? '\n\n⚠️ **ALERT:** ' + info.weather.alert : ''}`,
        weatherAlert: hasAlert ? { dest, message: info.weather.alert } : null
      };
    }
  }

  // ── Fallback ──
  return { text: `I heard: *"${text}"* 😅\n\nTry:\n• *Weather in [city]*\n• *Where is [landmark]*\n• Or say **help** for all capabilities!` };
}

// ─── Proactive Weather Banner ──────────────────────────────────────────────────
const WEATHER_ALERTS = Object.entries(DESTINATIONS)
  .filter(([, d]) => d.weather?.alert)
  .map(([dest, d]) => ({ dest, message: d.weather.alert, condition: d.weather.condition, temp: d.weather.temp }));

const ChatBot = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hello! I am the TripGenie Assistant ✈️\n\nAsk me about destinations, weather alerts, landmark addresses, currency rates, or just say **help**!" }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const addBotMessage = useCallback((msg) => {
    setMessages(prev => [...prev, { role: 'bot', ...msg }]);
  }, []);

  const send = useCallback(() => {
    if (!input.trim()) return;
    const userText = input;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const reply = generateReply(userText, navigate);
      addBotMessage({ text: reply.text, mapLink: reply.mapLink, weatherAlert: reply.weatherAlert, taxiInfo: reply.taxiInfo, destinationHint: reply.destinationHint });
      setTyping(false);
    }, 600 + Math.random() * 400);
  }, [input, navigate, addBotMessage]);

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  const renderText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => (
      <p key={i} style={{ margin: '0.2rem 0', lineHeight: '1.5' }}
        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>') }}
      />
    ));
  };

  const CHIPS = ['Budget for 5 days in Paris', 'Weather in Barbados', 'Where is Eiffel Tower?', 'Convert 500 INR to EUR', 'Help'];


  return (
    <>
      {/* Proactive weather alerts banner (shown on top of page, dismissible) */}
      {WEATHER_ALERTS.length > 0 && !alertDismissed && (
        <div style={{
          position: 'fixed', top: '5rem', right: '1rem', left: '1rem', maxWidth: '480px', marginLeft: 'auto',
          zIndex: 997, background: 'rgba(220,100,0,0.12)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(220,100,0,0.4)', borderRadius: 'var(--radius-md)',
          padding: '0.75rem 1rem', boxShadow: '0 8px 20px rgba(0,0,0,0.3)'
        }}>
          {WEATHER_ALERTS.map(a => (
            <div key={a.dest} style={{ marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
              <AlertTriangle size={18} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.8rem' }}>
                <strong style={{ color: '#fbbf24' }}>TRAVEL ALERT — {a.dest.toUpperCase()}: </strong>
                <span style={{ color: 'var(--color-sand)' }}>{a.condition}. {a.message.split('.')[0]}.</span>
              </div>
            </div>
          ))}
          <button onClick={() => setAlertDismissed(true)} style={{ position: 'absolute', top: '0.5rem', right: '0.75rem', background: 'none', border: 'none', color: 'var(--color-sand)', cursor: 'pointer', fontSize: '1rem' }}>×</button>
        </div>
      )}

      {/* Floating chat button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="btn btn-primary"
        style={{ position: 'fixed', bottom: '2rem', right: '2rem', borderRadius: 'var(--radius-full)', width: '60px', height: '60px', padding: 0, zIndex: 999, boxShadow: '0 8px 25px rgba(238,155,0,0.45)', transition: 'transform 0.2s' }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        title="AI Travel Assistant"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat window */}
      {open && (
        <div style={{
          position: 'fixed', bottom: '5.5rem', right: '2rem', zIndex: 998,
          width: '380px', maxWidth: 'calc(100vw - 2rem)',
          background: 'rgba(0,15,22,0.93)', backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.12)', borderRadius: 'var(--radius-lg)',
          overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
          display: 'flex', flexDirection: 'column'
        }}>
          {/* Header */}
          <div style={{ padding: '1rem 1.25rem', background: 'linear-gradient(135deg, var(--color-ocean), var(--color-ocean-deep))', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', background: 'linear-gradient(135deg, var(--color-sunset), var(--color-sunset-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Bot size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: '600', fontSize: '0.95rem' }}>AI Travel Companion</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#4ade80' }} />
                <span style={{ fontSize: '0.72rem', color: 'var(--color-sand)' }}>Online · Weather + Location + Currency</span>
              </div>
            </div>
            {WEATHER_ALERTS.length > 0 && (
              <div style={{ background: 'rgba(251,191,36,0.15)', border: '1px solid rgba(251,191,36,0.4)', borderRadius: 'var(--radius-full)', padding: '0.15rem 0.5rem', fontSize: '0.7rem', color: '#fbbf24' }}>
                {WEATHER_ALERTS.length} Alert{WEATHER_ALERTS.length > 1 ? 's' : ''}
              </div>
            )}
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', maxHeight: '360px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', gap: '0.5rem', alignItems: 'flex-start' }}>
                {m.role === 'bot' && (
                  <div style={{ width: '28px', height: '28px', flexShrink: 0, borderRadius: 'var(--radius-full)', background: 'linear-gradient(135deg, var(--color-sunset), var(--color-sunset-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '2px' }}>
                    {m.weatherAlert ? <AlertTriangle size={13} className="animate-pulse-alert" /> : m.mapLink ? <MapPin size={13} /> : <Bot size={13} />}
                  </div>
                )}
                <div style={{ maxWidth: '82%', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{
                    padding: '0.65rem 0.9rem', fontSize: '0.85rem', lineHeight: 1.5,
                    borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: m.role === 'user' ? 'linear-gradient(135deg, var(--color-sunset), var(--color-sunset-light))' :
                      m.weatherAlert ? 'rgba(251,191,36,0.1)' : 'rgba(255,255,255,0.08)',
                    border: m.weatherAlert ? '1px solid rgba(251,191,36,0.3)' : undefined
                  }}>
                    {renderText(m.text)}
                  </div>
                  {/* Map pin button */}
                  {m.mapLink && (
                    <a href={m.mapLink.url} target="_blank" rel="noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', padding: '0.35rem 0.8rem', borderRadius: 'var(--radius-full)', background: 'rgba(0,163,150,0.15)', border: '1px solid rgba(0,163,150,0.4)', color: 'var(--color-ocean-light)', textDecoration: 'none', transition: 'background 0.2s' }}>
                      <MapPin size={12} /> Open Map Pin — {m.mapLink.label}
                    </a>
                  )}
                  {/* Add to itinerary */}
                  {m.destinationHint && (
                    <button onClick={() => navigate(`/itinerary/${m.destinationHint}`)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', padding: '0.35rem 0.8rem', borderRadius: 'var(--radius-full)', background: 'rgba(238,155,0,0.12)', border: '1px solid rgba(238,155,0,0.3)', color: 'var(--color-sunset-light)', cursor: 'pointer' }}>
                      <Navigation size={12} /> Add to {m.destinationHint} Itinerary
                    </button>
                  )}
                </div>
                {m.role === 'user' && (
                  <div style={{ width: '28px', height: '28px', flexShrink: 0, borderRadius: 'var(--radius-full)', background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '2px' }}>
                    <User size={13} />
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-full)', background: 'linear-gradient(135deg, var(--color-sunset), var(--color-sunset-light))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={13} />
                </div>
                <div style={{ padding: '0.65rem 1rem', borderRadius: '16px 16px 16px 4px', background: 'rgba(255,255,255,0.08)' }}>
                  <Loader size={16} color="var(--color-sand)" style={{ animation: 'spin 1s linear infinite' }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick chips */}
          <div style={{ padding: '0.5rem 1rem', display: 'flex', gap: '0.35rem', flexWrap: 'wrap', borderTop: '1px solid rgba(255,255,255,0.07)', maxHeight: '80px', overflowY: 'auto' }}>
            {CHIPS.map(chip => (
              <button key={chip} onClick={() => setInput(chip)}
                style={{ fontSize: '0.7rem', padding: '0.2rem 0.55rem', borderRadius: 'var(--radius-full)', background: 'rgba(238,155,0,0.1)', border: '1px solid rgba(238,155,0,0.25)', color: 'var(--color-sunset-light)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Ask anything…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              style={{ flex: 1, fontSize: '0.875rem', padding: '0.6rem 0.9rem' }}
            />
            <button onClick={send} className="btn btn-primary" disabled={!input.trim()} style={{ padding: '0.6rem 0.9rem', borderRadius: 'var(--radius-full)', opacity: input.trim() ? 1 : 0.5 }}>
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </>
  );
};

export default ChatBot;
