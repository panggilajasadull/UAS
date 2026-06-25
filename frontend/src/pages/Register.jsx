import React, { useState } from 'react';

export default function Register({ setView }) {
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    tanggal_lahir: '',
    no_hp: '',
    alamat: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nama || !formData.email || !formData.password) {
      setError('Nama, Email, dan Password wajib diisi.');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mendaftar. Silakan periksa kembali data Anda.');
      }

      setSuccess('Pendaftaran berhasil! Mengalihkan ke halaman masuk dalam 2 detik...');
      setTimeout(() => {
        setView('login');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="glass-card auth-card fade-in">
        <div className="auth-header">
          <h2>Daftar Akun Pasien</h2>
          <p>Mulai konsultasi medis online Anda secara mudah</p>
        </div>

        {error && (
          <div className="alert-banner alert-error">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert-banner alert-success">
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nama Lengkap</label>
            <input
              type="text"
              name="nama"
              className="form-control"
              placeholder="Rudi Hermawan"
              value={formData.nama}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Alamat Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="rudi@gmail.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Minimal 6 karakter"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Tanggal Lahir</label>
              <input
                type="date"
                name="tanggal_lahir"
                className="form-control"
                value={formData.tanggal_lahir}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">No. HP / Telepon</label>
              <input
                type="tel"
                name="no_hp"
                className="form-control"
                placeholder="081234567..."
                value={formData.no_hp}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Alamat Lengkap</label>
            <textarea
              name="alamat"
              className="form-control"
              placeholder="Jl. Merdeka No. 45, Bandung"
              rows="3"
              style={{ fontFamily: 'inherit', resize: 'vertical' }}
              value={formData.alamat}
              onChange={handleChange}
            ></textarea>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '10px' }}
            disabled={loading}
          >
            {loading ? 'Memproses...' : 'Daftar Sebagai Pasien'}
          </button>
        </form>

        <div className="auth-link">
          Sudah memiliki akun?{' '}
          <span onClick={() => setView('login')}>Masuk Di Sini</span>
        </div>
      </div>
    </div>
  );
}
