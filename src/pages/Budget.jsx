import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import BackHome from '../components/BackHome';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Wallet, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const categories = ['Flights', 'Accommodation', 'Food', 'Activities', 'Transport'];

const Budget = () => {
  const [estimates, setEstimates] = useState({
    Flights: 500,
    Accommodation: 1000,
    Food: 400,
    Activities: 300,
    Transport: 150
  });

  const [actuals, setActuals] = useState({
    Flights: 550,
    Accommodation: 1000,
    Food: 250,
    Activities: 350,
    Transport: 100
  });

  const handleEstimateChange = (cat, val) => {
    setEstimates(prev => ({ ...prev, [cat]: Number(val) }));
  };

  const handleActualChange = (cat, val) => {
    setActuals(prev => ({ ...prev, [cat]: Number(val) }));
  };

  const totalEstimate = Object.values(estimates).reduce((a, b) => a + b, 0);
  const totalActual = Object.values(actuals).reduce((a, b) => a + b, 0);
  const totalVariation = totalEstimate - totalActual;

  const chartData = {
    labels: categories,
    datasets: [
      {
        label: 'Estimated Budget ($)',
        data: categories.map(c => estimates[c]),
        backgroundColor: 'rgba(238, 155, 0, 0.7)', // Sunset light
        borderColor: '#ee9b00',
        borderWidth: 1,
      },
      {
        label: 'Real Spent ($)',
        data: categories.map(c => actuals[c]),
        backgroundColor: 'rgba(0, 95, 115, 0.7)', // Ocean
        borderColor: '#005f73',
        borderWidth: 1,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top', labels: { color: '#ffffff' } },
      title: { display: true, text: 'Budget Variation Analysis', color: '#ffffff', font: { size: 18 } }
    },
    scales: {
      y: { ticks: { color: '#94d2bd' }, grid: { color: 'rgba(255,255,255,0.1)' } },
      x: { ticks: { color: '#94d2bd' }, grid: { display: false } }
    }
  };

  return (
    <div className="app-container">
      <Navbar />
      
      <div className="main-content" style={{ padding: '2rem 1rem' }}>
        <BackHome />
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <Wallet size={48} color="var(--color-sunset-light)" style={{ marginBottom: '1rem' }} />
          <h1>Advanced Budget Variation Tracker</h1>
          <p style={{ color: 'var(--color-sand)' }}>
            Plan your expenses, log real-time spending, and analyze the variations.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
          {/* Estimation Mode */}
          <div className="glass-panel">
            <h3 style={{ color: 'var(--color-sunset-light)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingDown size={20} /> Estimation Mode
            </h3>
            {categories.map(cat => (
              <div key={`est-${cat}`} className="input-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <label className="input-label" style={{ width: '120px', margin: 0 }}>{cat}</label>
                <div style={{ position: 'relative', flex: 1 }}>
                  <DollarSign size={16} color="var(--color-sand)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="number" 
                    className="input-field" 
                    style={{ paddingLeft: '2.5rem' }}
                    value={estimates[cat]}
                    onChange={(e) => handleEstimateChange(cat, e.target.value)}
                  />
                </div>
              </div>
            ))}
            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--color-glass-border)', display: 'flex', justifyContent: 'space-between' }}>
              <strong>Total Estimated:</strong>
              <span style={{ color: 'var(--color-sunset-light)', fontSize: '1.25rem' }}>${totalEstimate}</span>
            </div>
          </div>

          {/* Real-Time Logging */}
          <div className="glass-panel">
            <h3 style={{ color: 'var(--color-ocean-light)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} /> Real-Time Expense Logger
            </h3>
            {categories.map(cat => (
              <div key={`act-${cat}`} className="input-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <label className="input-label" style={{ width: '120px', margin: 0 }}>{cat}</label>
                <div style={{ position: 'relative', flex: 1 }}>
                  <DollarSign size={16} color="var(--color-sand)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="number" 
                    className="input-field" 
                    style={{ paddingLeft: '2.5rem' }}
                    value={actuals[cat]}
                    onChange={(e) => handleActualChange(cat, e.target.value)}
                  />
                </div>
              </div>
            ))}
            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--color-glass-border)', display: 'flex', justifyContent: 'space-between' }}>
              <strong>Total Spent:</strong>
              <span style={{ color: 'var(--color-ocean-light)', fontSize: '1.25rem' }}>${totalActual}</span>
            </div>
          </div>
        </div>

        {/* Variation Analysis */}
        <div className="glass-panel-dark" style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ margin: 0 }}>Variation Analysis Report</h3>
            <div style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', background: totalVariation >= 0 ? 'rgba(148, 210, 189, 0.2)' : 'rgba(238, 155, 0, 0.2)', color: totalVariation >= 0 ? 'var(--color-sand)' : 'var(--color-sunset-light)' }}>
              {totalVariation >= 0 ? `Under Budget by $${totalVariation}` : `Over Budget by $${Math.abs(totalVariation)}`}
            </div>
          </div>
          <div style={{ height: '400px' }}>
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Budget;
