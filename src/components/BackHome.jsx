import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';

const BackHome = () => {
  const navigate = useNavigate();
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <button
        onClick={() => navigate('/dashboard')}
        className="btn"
        style={{
          background: 'rgba(238,155,0,0.1)',
          border: '1px solid var(--color-sunset)',
          color: 'var(--color-sunset-light)',
          padding: '0.5rem 1.25rem',
          fontSize: '0.9rem',
          gap: '0.5rem'
        }}
      >
        <Home size={16} /> Back to Home
      </button>
    </div>
  );
};

export default BackHome;
