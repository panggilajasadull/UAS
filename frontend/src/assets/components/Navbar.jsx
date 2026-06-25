import React from 'react';
import logo from '../logo1.png';

export default function Navbar({ user, setView, onLogout }) {
  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'dokter': return 'Dokter';
      case 'pasien': return 'Pasien';
      default: return '';
    }
  };

  return (
    <nav style={{
      backgroundColor: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border-color)',
      padding: '16px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div
        onClick={() => setView(user ? 'dashboard' : 'login')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          cursor: 'pointer',
          fontWeight: 700,
          fontSize: '1.25rem',
          color: 'var(--primary)'
        }}
      >
        <img
          src={logo}
          alt="Logo Klinik"
          style={{
            width: '90px',
            height: '90px',
            objectFit: 'contain'
          }}
        />

        <span className="text-gradient">Klinik Online</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {user ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-main)' }}>{user.nama}</span>
              <span
                className={`badge badge-${user.role === 'dokter' ? 'approved' : user.role === 'admin' ? 'completed' : 'pending'}`}
                style={{ fontSize: '0.7rem', padding: '2px 8px', marginTop: '2px' }}
              >
                {getRoleLabel(user.role)}
              </span>
            </div>

            <button
              className="btn btn-outline"
              onClick={onLogout}
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <button
              className="btn btn-ghost"
              onClick={() => setView('login')}
              style={{ padding: '8px 16px', fontSize: '0.9rem' }}
            >
              Masuk
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setView('register')}
              style={{ padding: '8px 16px', fontSize: '0.9rem' }}
            >
              Daftar Pasien
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
