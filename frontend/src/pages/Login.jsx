import React, { useState } from 'react';
import { FaEye, FaEyeSlash, FaWhatsapp } from 'react-icons/fa';
import doctor1 from '../assets/doctor_male2.png';
import doctor2 from '../assets/dokter4.jpeg';
import doctor3 from '../assets/dokter1.jpeg';
import doctor4 from '../assets/dokter3.jpeg';
import doctor5 from '../assets/dokter2.jpeg';

const doctorsList = [
  {
    nama: 'Dr. Ridho Gustama, Sp.A',
    spesialisasi: 'Spesialis Anak (Pediatri)',
    jadwal: 'Senin - Rabu, 09:00 - 12:00',
    foto: doctor1,
    wa: 'https://wa.me/6281223883253?text=Halo%20Dr.%20Ridho%2c%20saya%20ingin%20berkonsultasi%20mengenai%20kesehatan%20anak%20saya.'
  },
  {
    nama: 'Dr. Devina ayuliani, Sp.OG',
    spesialisasi: 'Spesialis Kandungan (Obgyn)',
    jadwal: 'Kamis - Sabtu, 13:00 - 16:00',
    foto: doctor2,
    wa: 'https://wa.me/628889579489?text=Halo%20Dr.%20Devina%2c%20saya%20ingin%20berkonsultasi%20mengenai%20kandungan.'
  },
  {
    nama: 'Dr. M.abdul azis, Sp.PD',
    spesialisasi: 'Spesialis Penyakit Dalam',
    jadwal: 'Senin - Jumat, 17:00 - 20:00',
    foto: doctor3,
    wa: 'https://wa.me/62881022082658?text=Halo%20Dr.%20azis%2c%20saya%20ingin%20berkonsultasi%20mengenai%20kesehatan%20saya.'
  },
  {
    nama: 'Dr. M.Fauzi Akbar, Sp.KK',
    spesialisasi: 'Spesialis Kulit & Kelamin',
    jadwal: 'Senin & Kamis, 14:00 - 17:00',
    foto: doctor4,
    wa: 'https://wa.me/6281323258097?text=Halo%20Dr.%20Fauzi%2c%20saya%20ingin%20berkonsultasi%20mengenai%20kesehatan%20kulit.'
  },
  {
    nama: 'Dr. Paiton wenda, Sp.JP',
    spesialisasi: 'Spesialis Jantung',
    jadwal: 'Selasa & Jumat, 08:00 - 11:00',
    foto: doctor5,
    wa: 'https://wa.me/6282199086831?text=Halo%20Dr.%20paiton%2c%20saya%20ingin%20berkonsultasi%20mengenai%20kesehatan%20jantung.'
  }
];

export default function Login({ setView, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email dan Password wajib diisi.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal masuk. Silakan cek kembali email & password Anda.');
      }

      onLoginSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container-vertical">
        {/* Centered Login Card */}
        <div className="glass-card auth-card fade-in">
          <div className="auth-header">
            <h2>Selamat Datang</h2>
            <p>Silakan masuk ke akun Klinik Online Anda</p>
          </div>

          {error && (
            <div className="alert-banner alert-error">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Alamat Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>

              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingRight: '45px' }}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    color: '#666',
                    fontSize: '18px'
                  }}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '10px' }}
              disabled={loading}
            >
              {loading ? 'Memproses...' : 'Masuk Ke Akun'}
            </button>
          </form>

          <div className="auth-link">
            Belum punya akun pasien?{' '}
            <span onClick={() => setView('register')}>Daftar Sekarang</span>
          </div>
        </div>

        {/* Doctor Profiles Section */}
        <div className="doctors-section fade-in">
          <div className="doctors-section-header">
            <h3>Jadwal Dokter Spesialis Kami</h3>
            <p>Berikut adalah jadwal praktik dan spesialisasi dokter kami</p>
          </div>

          <div className="doctors-grid-horizontal">
            {doctorsList.map((doc, idx) => (
              <div key={idx} className="doctor-item-card">
                <div className="doctor-item-avatar-wrapper">
                  <img src={doc.foto} alt={doc.nama} className="doctor-item-avatar" />
                  <span className="doctor-item-badge-online"></span>
                </div>
                <h4 className="doctor-item-name">{doc.nama}</h4>
                <span className="doctor-item-specialty">{doc.spesialisasi}</span>
                <p className="doctor-item-schedule">🕒 {doc.jadwal}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
