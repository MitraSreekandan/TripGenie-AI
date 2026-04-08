import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import BackHome from '../components/BackHome';
import { RefreshCw, ArrowRight, Search, Globe } from 'lucide-react';

// Comprehensive currency data — code, name, symbol, country
const ALL_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$', country: 'United States' },
  { code: 'EUR', name: 'Euro', symbol: '€', country: 'Europe' },
  { code: 'GBP', name: 'British Pound', symbol: '£', country: 'United Kingdom' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', country: 'India' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', country: 'Japan' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', country: 'China' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', country: 'Australia' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', country: 'Canada' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr', country: 'Switzerland' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', country: 'Singapore' },
  { code: 'AED', name: 'Emirati Dirham', symbol: 'د.إ', country: 'UAE' },
  { code: 'BBD', name: 'Barbados Dollar', symbol: 'Bds$', country: 'Barbados' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س', country: 'Saudi Arabia' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', country: 'Brazil' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', country: 'Mexico' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', country: 'South Africa' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', country: 'South Korea' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', country: 'Hong Kong' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', country: 'Norway' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', country: 'Sweden' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', country: 'Denmark' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', country: 'New Zealand' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', country: 'Thailand' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', country: 'Malaysia' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', country: 'Indonesia' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', country: 'Philippines' },
  { code: 'TWD', name: 'Taiwan Dollar', symbol: 'NT$', country: 'Taiwan' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨', country: 'Pakistan' },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', country: 'Bangladesh' },
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: '₨', country: 'Sri Lanka' },
  { code: 'NPR', name: 'Nepalese Rupee', symbol: '₨', country: 'Nepal' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', country: 'Nigeria' },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: '₵', country: 'Ghana' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', country: 'Kenya' },
  { code: 'EGP', name: 'Egyptian Pound', symbol: '£', country: 'Egypt' },
  { code: 'MAD', name: 'Moroccan Dirham', symbol: 'MAD', country: 'Morocco' },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', country: 'Qatar' },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', country: 'Kuwait' },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب', country: 'Bahrain' },
  { code: 'OMR', name: 'Omani Rial', symbol: 'ر.ع.', country: 'Oman' },
  { code: 'JOD', name: 'Jordanian Dinar', symbol: 'JD', country: 'Jordan' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', country: 'Turkey' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', country: 'Poland' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', country: 'Czech Republic' },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', country: 'Hungary' },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei', country: 'Romania' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', country: 'Russia' },
  { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', country: 'Ukraine' },
  { code: 'ILS', name: 'Israeli Shekel', symbol: '₪', country: 'Israel' },
  { code: 'CLP', name: 'Chilean Peso', symbol: '$', country: 'Chile' },
  { code: 'COP', name: 'Colombian Peso', symbol: '$', country: 'Colombia' },
  { code: 'PEN', name: 'Peruvian Sol', symbol: 'S/', country: 'Peru' },
  { code: 'ARS', name: 'Argentine Peso', symbol: '$', country: 'Argentina' },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', country: 'Vietnam' },
  { code: 'MMK', name: 'Myanmar Kyat', symbol: 'K', country: 'Myanmar' },
  { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв', country: 'Bulgaria' },
  { code: 'HRK', name: 'Croatian Kuna', symbol: 'kn', country: 'Croatia' },
  { code: 'ISK', name: 'Icelandic Krona', symbol: 'kr', country: 'Iceland' },
  { code: 'TTD', name: 'Trinidad Dollar', symbol: 'TT$', country: 'Trinidad & Tobago' },
  { code: 'JMD', name: 'Jamaican Dollar', symbol: 'J$', country: 'Jamaica' },
  { code: 'XCD', name: 'East Caribbean Dollar', symbol: 'EC$', country: 'Eastern Caribbean' },
];

// Destination name → currency code mapping
const DEST_MAP = {
  paris: 'EUR', france: 'EUR', europe: 'EUR', germany: 'EUR', spain: 'EUR', italy: 'EUR', portugal: 'EUR', greece: 'EUR', netherlands: 'EUR',
  switzerland: 'CHF',
  barbados: 'BBD', caribbean: 'USD',
  tokyo: 'JPY', japan: 'JPY',
  london: 'GBP', uk: 'GBP', 'united kingdom': 'GBP', england: 'GBP',
  dubai: 'AED', uae: 'AED', 'united arab emirates': 'AED',
  singapore: 'SGD',
  australia: 'AUD', sydney: 'AUD', melbourne: 'AUD',
  canada: 'CAD', toronto: 'CAD', vancouver: 'CAD',
  'new york': 'USD', usa: 'USD', 'united states': 'USD', america: 'USD',
  india: 'INR', mumbai: 'INR', delhi: 'INR', bangalore: 'INR',
  china: 'CNY', beijing: 'CNY', shanghai: 'CNY',
  thailand: 'THB', bangkok: 'THB', phuket: 'THB',
  malaysia: 'MYR', 'kuala lumpur': 'MYR',
  indonesia: 'IDR', bali: 'IDR', jakarta: 'IDR',
  turkey: 'TRY', istanbul: 'TRY',
  egypt: 'EGP', cairo: 'EGP',
  morocco: 'MAD', marrakech: 'MAD',
  kenya: 'KES', nairobi: 'KES',
  nigeria: 'NGN', lagos: 'NGN',
  'south africa': 'ZAR', 'cape town': 'ZAR',
  'saudi arabia': 'SAR', riyadh: 'SAR',
  qatar: 'QAR', doha: 'QAR',
  brazil: 'BRL', 'rio de janeiro': 'BRL', 'sao paulo': 'BRL',
  mexico: 'MXN', 'mexico city': 'MXN', cancun: 'MXN',
  'south korea': 'KRW', seoul: 'KRW',
  vietnam: 'VND', 'ho chi minh': 'VND', hanoi: 'VND',
  philippines: 'PHP', manila: 'PHP',
  nepal: 'NPR', kathmandu: 'NPR',
  'sri lanka': 'LKR', colombo: 'LKR',
  iceland: 'ISK', reykjavik: 'ISK',
  norway: 'NOK', oslo: 'NOK',
  sweden: 'SEK', stockholm: 'SEK',
  denmark: 'DKK', copenhagen: 'DKK',
  'new zealand': 'NZD', auckland: 'NZD',
  israel: 'ILS', 'tel aviv': 'ILS', jerusalem: 'ILS',
  chile: 'CLP', santiago: 'CLP',
  argentina: 'ARS', 'buenos aires': 'ARS',
  peru: 'PEN', lima: 'PEN',
  columbia: 'COP', colombia: 'COP', bogota: 'COP',
};

const CurrencyConverter = () => {
  const [amount, setAmount] = useState('500');
  const [from, setFrom] = useState('INR');
  const [to, setTo] = useState('EUR');
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('');
  const [error, setError] = useState('');
  const [destination, setDestination] = useState('');
  const [fromSearch, setFromSearch] = useState('');
  const [toSearch, setToSearch] = useState('');
  const [showFromList, setShowFromList] = useState(false);
  const [showToList, setShowToList] = useState(false);

  const fetchRates = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!res.ok) throw new Error('Network response was not ok');
      const data = await res.json();
      setRates(data.rates);
      const dt = new Date(data.time_last_update_utc);
      setLastUpdated(dt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST');
    } catch (e) {
      setError('Could not fetch live rates. Showing approximate values.');
      // Fallback rates relative to USD
      setRates({ USD:1, EUR:0.93, GBP:0.79, INR:83.2, JPY:149.8, CNY:7.22, AUD:1.55, CAD:1.36, CHF:0.9, SGD:1.35, AED:3.67, BBD:2.0, SAR:3.75, BRL:5.05, MXN:17.2, ZAR:18.5, KRW:1330, HKD:7.83, NOK:10.6, SEK:10.4, DKK:6.9, NZD:1.65, THB:35.5, MYR:4.65, IDR:15600, PHP:56.8, TWD:31.9, PKR:278, BDT:109, LKR:306, NPR:133, NGN:1540, GHS:15.5, KES:132, EGP:30.9, MAD:10.0, QAR:3.64, KWD:0.308, BHD:0.376, OMR:0.385, JOD:0.71, TRY:32.1, PLN:3.97, CZK:22.9, HUF:355, RON:4.65, RUB:91.5, UAH:38.4, ILS:3.68, CLP:924, COP:3890, PEN:3.74, ARS:865, VND:24800, MMK:2095, BGN:1.82, ISK:138, TTD:6.78, JMD:157, XCD:2.70 });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRates(); }, [fetchRates]);

  const convertRate = (fromCode, toCode) => {
    if (!rates[fromCode] || !rates[toCode]) return null;
    return rates[toCode] / rates[fromCode];
  };

  const numericAmount = parseFloat(amount) || 0;
  const rate = convertRate(from, to);
  const result = rate !== null ? numericAmount * rate : null;

  const swap = () => { setFrom(to); setTo(from); };

  const detectCurrency = () => {
    const key = destination.trim().toLowerCase();
    const detected = DEST_MAP[key];
    if (detected) setTo(detected);
  };

  const filteredFrom = ALL_CURRENCIES.filter(c =>
    c.code.includes(fromSearch.toUpperCase()) ||
    c.name.toLowerCase().includes(fromSearch.toLowerCase()) ||
    c.country.toLowerCase().includes(fromSearch.toLowerCase())
  );
  const filteredTo = ALL_CURRENCIES.filter(c =>
    c.code.includes(toSearch.toUpperCase()) ||
    c.name.toLowerCase().includes(toSearch.toLowerCase()) ||
    c.country.toLowerCase().includes(toSearch.toLowerCase())
  );

  const fromCurrency = ALL_CURRENCIES.find(c => c.code === from) || { name: from, symbol: '' };
  const toCurrency = ALL_CURRENCIES.find(c => c.code === to) || { name: to, symbol: '' };

  const dropdownStyle = {
    position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 100,
    background: '#001a24', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 'var(--radius-sm)',
    maxHeight: '220px', overflowY: 'auto',
  };

  const dropItemStyle = (active) => ({
    padding: '0.6rem 1rem', cursor: 'pointer', fontSize: '0.875rem',
    background: active ? 'rgba(238,155,0,0.1)' : 'transparent',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    display: 'flex', justifyContent: 'space-between',
  });

  return (
    <div className="app-container">
      <Navbar />
      <div className="main-content" style={{ padding: '1rem 1rem 4rem' }}>
        <BackHome />

        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <Globe size={44} color="var(--color-sunset-light)" style={{ marginBottom: '0.75rem' }} />
          <h1>Global Currency Converter</h1>
          <p style={{ color: 'var(--color-sand)' }}>
            Live exchange rates for every country in the world.
          </p>
          {lastUpdated && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', background: 'rgba(148,210,189,0.1)', border: '1px solid rgba(148,210,189,0.3)', borderRadius: 'var(--radius-full)', padding: '0.25rem 1rem', fontSize: '0.8rem', color: 'var(--color-sand)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80' }} />
              Live rates as of {lastUpdated}
            </div>
          )}
          {error && <p style={{ color: 'var(--color-sunset-light)', fontSize: '0.8rem', marginTop: '0.5rem' }}>{error}</p>}
        </div>

        <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Destination auto-detect */}
          <div className="glass-panel">
            <h3 style={{ color: 'var(--color-sunset-light)', marginBottom: '1rem', fontSize: '1rem' }}>
              Auto-Detect Destination Currency
            </h3>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <input type="text" className="input-field" placeholder="Type any city or country (e.g. Tokyo, Brazil, Iceland...)" value={destination} onChange={e => setDestination(e.target.value)} style={{ flex: 1 }} />
              <button onClick={detectCurrency} className="btn btn-primary" style={{ flexShrink: 0, padding: '0 1.5rem' }}>Detect</button>
            </div>
          </div>

          {/* Main Converter */}
          <div className="glass-panel-dark">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>Converter</h3>
              <button onClick={fetchRates} className="btn" style={{ background: 'transparent', border: '1px solid var(--color-glass-border)', padding: '0.5rem', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--color-sand)' }}>
                <RefreshCw size={14} /> Refresh Rates
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '1rem', alignItems: 'start', marginBottom: '1.5rem' }}>
              {/* From */}
              <div>
                <label className="input-label">Amount & From</label>
                <input type="number" className="input-field" value={amount} min="0" onChange={e => setAmount(e.target.value)} style={{ marginBottom: '0.5rem' }} />
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={14} color="var(--color-sand)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', zIndex: 1 }} />
                    <input type="text" className="input-field" placeholder="Search currency…" value={fromSearch} style={{ paddingLeft: '2.25rem' }}
                      onChange={e => { setFromSearch(e.target.value); setShowFromList(true); }}
                      onFocus={() => setShowFromList(true)}
                    />
                  </div>
                  <div style={{ padding: '0.6rem 1rem', background: 'rgba(238,155,0,0.08)', borderRadius: 'var(--radius-sm)', marginTop: '0.4rem', fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-sunset-light)' }}>
                    {from} — {fromCurrency.name}
                  </div>
                  {showFromList && (
                    <div style={dropdownStyle} onMouseLeave={() => setShowFromList(false)}>
                      {filteredFrom.slice(0, 20).map(c => (
                        <div key={c.code} style={dropItemStyle(c.code === from)}
                          onClick={() => { setFrom(c.code); setFromSearch(''); setShowFromList(false); }}>
                          <span>{c.code} — {c.name}</span>
                          <span style={{ color: 'var(--color-sand)', fontSize: '0.75rem' }}>{c.country}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Swap */}
              <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '3.5rem' }}>
                <button onClick={swap} className="btn" title="Swap currencies" style={{ background: 'rgba(238,155,0,0.1)', border: '1px solid var(--color-sunset)', padding: '0.75rem', borderRadius: 'var(--radius-full)' }}>
                  <RefreshCw size={18} color="var(--color-sunset-light)" />
                </button>
              </div>

              {/* To */}
              <div>
                <label className="input-label">To Currency</label>
                <div style={{ height: '46px', marginBottom: '0.5rem' }} />
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={14} color="var(--color-sand)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', zIndex: 1 }} />
                    <input type="text" className="input-field" placeholder="Search currency…" value={toSearch} style={{ paddingLeft: '2.25rem' }}
                      onChange={e => { setToSearch(e.target.value); setShowToList(true); }}
                      onFocus={() => setShowToList(true)}
                    />
                  </div>
                  <div style={{ padding: '0.6rem 1rem', background: 'rgba(0,163,150,0.08)', borderRadius: 'var(--radius-sm)', marginTop: '0.4rem', fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-ocean-light)' }}>
                    {to} — {toCurrency.name}
                  </div>
                  {showToList && (
                    <div style={dropdownStyle} onMouseLeave={() => setShowToList(false)}>
                      {filteredTo.slice(0, 20).map(c => (
                        <div key={c.code} style={dropItemStyle(c.code === to)}
                          onClick={() => { setTo(c.code); setToSearch(''); setShowToList(false); }}>
                          <span>{c.code} — {c.name}</span>
                          <span style={{ color: 'var(--color-sand)', fontSize: '0.75rem' }}>{c.country}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Result */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-sand)' }}>
                <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ marginTop: '0.5rem' }}>Fetching live rates…</p>
              </div>
            ) : result !== null ? (
              <div style={{ background: 'linear-gradient(135deg, rgba(238,155,0,0.1), rgba(0,95,115,0.15))', border: '1px solid rgba(238,155,0,0.3)', borderRadius: 'var(--radius-md)', padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <p style={{ color: 'var(--color-sand)', margin: '0 0 0.25rem', fontSize: '0.875rem' }}>{numericAmount} {fromCurrency.name}</p>
                  <p style={{ color: 'var(--color-sand)', fontSize: '0.75rem', margin: 0 }}>1 {from} = {rate.toFixed(4)} {to}</p>
                </div>
                <ArrowRight size={28} color="var(--color-sunset)" />
                <div style={{ textAlign: 'right' }}>
                  <p style={{ color: 'var(--color-sunset-light)', fontSize: '2.25rem', fontWeight: '700', margin: '0 0 0.1rem' }}>
                    {toCurrency.symbol}{result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p style={{ color: 'var(--color-sand)', fontSize: '0.8rem', margin: 0 }}>{toCurrency.name}</p>
                </div>
              </div>
            ) : null}
          </div>

          {/* Popular currencies grid */}
          <div className="glass-panel">
            <h3 style={{ marginBottom: '1.25rem' }}>All Exchange Rates vs {from}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.6rem', maxHeight: '340px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {ALL_CURRENCIES.filter(c => c.code !== from && rates[c.code] && rates[from]).map(c => {
                const r = rates[c.code] / rates[from];
                return (
                  <div key={c.code}
                    onClick={() => setTo(c.code)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', background: c.code === to ? 'rgba(238,155,0,0.12)' : 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', border: c.code === to ? '1px solid var(--color-sunset)' : '1px solid transparent', transition: 'all 0.2s' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: '600', fontSize: '0.875rem', color: 'var(--color-sunset-light)' }}>{c.code}</p>
                      <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--color-sand)' }}>{c.country}</p>
                    </div>
                    <span style={{ fontWeight: '600', fontSize: '0.875rem' }}>{r.toFixed(3)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default CurrencyConverter;
