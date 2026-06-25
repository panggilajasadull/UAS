import React, { useState, useEffect } from 'react';
import Navbar from "./assets/components/Navbar";
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [view, setView] = useState('login'); // 'login' | 'register' | 'dashboard'
  const [initialized, setInitialized] = useState(false);

  // Check login session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        setView('dashboard');
      } catch (e) {
        console.error('Failed to parse saved session:', e);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setInitialized(true);
  }, []);

  const handleLoginSuccess = (userToken, userData) => {
    localStorage.setItem('token', userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(userToken);
    setUser(userData);
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setView('login');
  };

  if (!initialized) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
        <h3>Inisialisasi Aplikasi...</h3>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        user={user}
        setView={(newView) => {
          if (user && newView !== 'login') {
            setView('dashboard');
          } else if (!user && (newView === 'login' || newView === 'register')) {
            setView(newView);
          }
        }}
        onLogout={handleLogout}
      />

      {user ? (
        <>
          {user.role === 'pasien' && <PatientDashboard token={token} />}
          {user.role === 'dokter' && <DoctorDashboard token={token} />}
          {user.role === 'admin' && <AdminDashboard token={token} />}
        </>
      ) : (
        <>
          {view === 'register' ? (
            <Register setView={setView} />
          ) : (
            <Login setView={setView} onLoginSuccess={handleLoginSuccess} />
          )}
        </>
      )}
    </div>
  );
}
