import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Itinerary from './pages/Itinerary';
import Budget from './pages/Budget';
import Profile from './pages/Profile';
import CurrencyConverter from './pages/CurrencyConverter';
import Journeys from './pages/Journeys';
import ChatBot from './components/ChatBot';
import './index.css';

// Pages where the chatbot should NOT appear
const NO_CHATBOT_ROUTES = ['/auth', '/onboarding'];

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/itinerary/:destination" element={<Itinerary />} />
          <Route path="/budget" element={<Budget />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/currency" element={<CurrencyConverter />} />
          <Route path="/journeys" element={<Journeys />} />
          <Route path="*" element={<Navigate to="/auth" />} />
        </Routes>
        {/* Global Floating ChatBot — shown on all authenticated pages */}
        <ChatBotWrapper />
      </div>
    </BrowserRouter>
  );
}

// Only show ChatBot when user is logged in and not on auth/onboarding
const ChatBotWrapper = () => {
  const path = window.location.pathname;
  const isAuth = NO_CHATBOT_ROUTES.some(r => path.startsWith(r));
  const user = localStorage.getItem('user');
  if (isAuth || !user) return null;
  return <ChatBot />;
};

export default App;
