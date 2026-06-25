import React, { useState, useEffect } from 'react';

export default function AdminDashboard({ token }) {
  const [activeTab, setActiveTab] = useState('summary');
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    completedAppointments: 0,
    pendingAppointments: 0,
    totalRevenue: 0
  });
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [payments, setPayments] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Doctor Form Modal
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [doctorForm, setDoctorForm] = useState({
    nama_dokter: '',
    email: '',
    password: '',
    spesialisasi: 'Spesialis Umum',
    jadwal_praktek: ''
  });
  const [isEditingDoctor, setIsEditingDoctor] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    const headers = { 'Authorization': `Bearer ${token}` };

    try {
      if (activeTab === 'summary') {
        const res = await fetch('/api/admin/stats', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setStats(data);
      } else if (activeTab === 'doctors') {
        const res = await fetch('/api/admin/doctors', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setDoctors(data);
      } else if (activeTab === 'patients') {
        const res = await fetch('/api/admin/patients', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setPatients(data);
      } else if (activeTab === 'payments') {
        const res = await fetch('/api/payments', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setPayments(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditModal = (doc) => {
    setIsEditingDoctor(true);
    setEditingDoctorId(doc.id);
    setDoctorForm({
      nama_dokter: doc.nama_dokter,
      email: doc.email,
      password: '',
      spesialisasi: doc.spesialisasi,
      jadwal_praktek: doc.jadwal_praktek
    });
    setShowDoctorModal(true);
  };

  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    if (!doctorForm.nama_dokter || !doctorForm.email || (!isEditingDoctor && !doctorForm.password) || !doctorForm.jadwal_praktek) {
      setError('Harap isi semua input form dokter.');
      return;
    }

    try {
      const url = isEditingDoctor 
        ? `/api/admin/doctors/${editingDoctorId}` 
        : '/api/admin/doctors';
      const method = isEditingDoctor ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(doctorForm)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess(isEditingDoctor ? 'Data dokter berhasil diperbarui.' : 'Dokter baru berhasil ditambahkan ke sistem.');
      setDoctorForm({
        nama_dokter: '',
        email: '',
        password: '',
        spesialisasi: 'Spesialis Umum',
        jadwal_praktek: ''
      });
      setShowDoctorModal(false);
      setIsEditingDoctor(false);
      setEditingDoctorId(null);
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteDoctor = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus dokter ini? Penghapusan akan menghapus seluruh data relasi dokter ini.')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/doctors/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess('Data dokter berhasil dihapus.');
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApprovePayment = async (id) => {
    try {
      const res = await fetch(`/api/admin/payments/${id}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess('Pembayaran berhasil divalidasi dan ditandai lunas.');
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <button 
          className={`sidebar-btn ${activeTab === 'summary' ? 'active' : ''}`}
          onClick={() => setActiveTab('summary')}
        >
          <span>📊</span> Ringkasan
        </button>
        <button 
          className={`sidebar-btn ${activeTab === 'doctors' ? 'active' : ''}`}
          onClick={() => setActiveTab('doctors')}
        >
          <span>👨‍⚕️</span> Kelola Dokter
        </button>
        <button 
          className={`sidebar-btn ${activeTab === 'patients' ? 'active' : ''}`}
          onClick={() => setActiveTab('patients')}
        >
          <span>👤</span> Kelola Pasien
        </button>
        <button 
          className={`sidebar-btn ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          <span>💳</span> Kelola Pembayaran
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {error && (
          <div className="alert-banner alert-error fade-in">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="alert-banner alert-success fade-in">
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        {/* Tab 1: Summary Stats */}
        {activeTab === 'summary' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Dashboard Administrasi</h2>
                <p>Pantau performa layanan, jumlah dokter, registrasi pasien, dan status keuangan klinik</p>
              </div>
            </div>

            {loading ? (
              <p>Memuat data statistik...</p>
            ) : (
              <>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>👨‍⚕️</div>
                    <div className="stat-info">
                      <div className="stat-value">{stats.totalDoctors}</div>
                      <div className="stat-label">Total Dokter</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon" style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)' }}>👤</div>
                    <div className="stat-info">
                      <div className="stat-value">{stats.totalPatients}</div>
                      <div className="stat-label">Total Pasien</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>🗓️</div>
                    <div className="stat-info">
                      <div className="stat-value">{stats.totalAppointments}</div>
                      <div className="stat-label">Total Sesi Janji</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon" style={{ backgroundColor: '#d1fae5', color: '#059669' }}>💰</div>
                    <div className="stat-info">
                      <div className="stat-value">Rp {stats.totalRevenue.toLocaleString('id-ID')}</div>
                      <div className="stat-label">Total Pendapatan</div>
                    </div>
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '16px' }}>Status Pendaftaran Konsultasi</h3>
                  <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="badge badge-pending" style={{ padding: '10px 16px', fontSize: '1rem' }}>
                        {stats.pendingAppointments} Menunggu Approval
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="badge badge-completed" style={{ padding: '10px 16px', fontSize: '1rem' }}>
                        {stats.completedAppointments} Selesai Ditangani
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Doctors List */}
        {activeTab === 'doctors' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Manajemen Data Dokter</h2>
                <p>Tambah akun dokter baru, sesuaikan spesialisasi, atau hapus dokter dari klinik</p>
              </div>
              <button className="btn btn-primary" onClick={() => {
                setIsEditingDoctor(false);
                setEditingDoctorId(null);
                setDoctorForm({
                  nama_dokter: '',
                  email: '',
                  password: '',
                  spesialisasi: 'Spesialis Umum',
                  jadwal_praktek: ''
                });
                setShowDoctorModal(true);
              }}>
                ➕ Tambah Dokter
              </button>
            </div>

            {loading && <p>Memuat data dokter...</p>}

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Nama Dokter</th>
                    <th>Spesialisasi</th>
                    <th>Email / Username</th>
                    <th>Jadwal Praktek</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc.id}>
                      <td style={{ fontWeight: 'bold' }}>{doc.nama_dokter}</td>
                      <td style={{ color: 'var(--primary)', fontWeight: 500 }}>{doc.spesialisasi}</td>
                      <td>{doc.email}</td>
                      <td>{doc.jadwal_praktek}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            className="btn btn-outline"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => handleOpenEditModal(doc)}
                          >
                            Edit
                          </button>
                          <button 
                            className="btn btn-outline"
                            style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--status-rejected)', borderColor: 'var(--status-rejected)' }}
                            onClick={() => handleDeleteDoctor(doc.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {doctors.length === 0 && !loading && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada dokter terdaftar di sistem.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Patients List */}
        {activeTab === 'patients' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Manajemen Data Pasien</h2>
                <p>Informasi detail rekam data pasien terdaftar</p>
              </div>
            </div>

            {loading && <p>Memuat data pasien...</p>}

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Nama Pasien</th>
                    <th>Email</th>
                    <th>No. HP</th>
                    <th>Tgl. Lahir</th>
                    <th>Alamat Lengkap</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((pat) => (
                    <tr key={pat.id}>
                      <td style={{ fontWeight: 'bold' }}>{pat.nama}</td>
                      <td>{pat.email}</td>
                      <td>{pat.no_hp || '-'}</td>
                      <td>{pat.tanggal_lahir || '-'}</td>
                      <td style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{pat.alamat || '-'}</td>
                    </tr>
                  ))}
                  {patients.length === 0 && !loading && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada pasien yang mendaftar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Payments List */}
        {activeTab === 'payments' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Kelola Status Transaksi & Pembayaran</h2>
                <p>Verifikasi pembayaran transfer bank dan e-wallet pasien secara manual</p>
              </div>
            </div>

            {loading && <p>Memuat invoice pembayaran...</p>}

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Pasien</th>
                    <th>Dokter yang Dituju</th>
                    <th>Total Tagihan</th>
                    <th>Metode Pembayaran</th>
                    <th>Status Pembayaran</th>
                    <th>Verifikasi Manual</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((pay) => (
                    <tr key={pay.id}>
                      <td style={{ fontWeight: 'bold' }}>#INV-{pay.id}</td>
                      <td>{pay.nama_pasien}</td>
                      <td>{pay.nama_dokter}</td>
                      <td style={{ fontWeight: 600 }}>Rp {pay.total_bayar.toLocaleString('id-ID')}</td>
                      <td>{pay.metode_pembayaran || '-'}</td>
                      <td>
                        <span className={`badge badge-${pay.status === 'Paid' ? 'completed' : 'rejected'}`}>
                          {pay.status === 'Paid' ? 'Lunas' : 'Belum Bayar'}
                        </span>
                      </td>
                      <td>
                        {pay.status === 'Unpaid' ? (
                          <button 
                            className="btn btn-primary"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => handleApprovePayment(pay.id)}
                          >
                            Setujui Pembayaran
                          </button>
                        ) : (
                          <span style={{ color: 'var(--status-completed)', fontWeight: 'bold', fontSize: '0.9rem' }}>Terverifikasi</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {payments.length === 0 && !loading && (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada tagihan pembayaran diterbitkan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal: Add/Edit Doctor */}
        {showDoctorModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3>{isEditingDoctor ? 'Edit Data Dokter' : 'Tambah Akun Dokter Baru'}</h3>
                <button className="close-btn" onClick={() => setShowDoctorModal(false)}>&times;</button>
              </div>
              <form onSubmit={handleSaveDoctor}>
                <div className="modal-body">
                  <div className="form-group">
                    <label className="form-label">Nama Dokter Lengkap</label>
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder="Dr. Hendra Gunawan, Sp.A"
                      value={doctorForm.nama_dokter}
                      onChange={(e) => setDoctorForm({ ...doctorForm, nama_dokter: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alamat Email Dokter</label>
                    <input 
                      type="email" 
                      className="form-control"
                      placeholder="hendra@klinik.com"
                      value={doctorForm.email}
                      onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password Akun {isEditingDoctor && '(Kosongkan jika tidak ingin diubah)'}</label>
                    <input 
                      type="password" 
                      className="form-control"
                      placeholder="••••••••"
                      value={doctorForm.password}
                      onChange={(e) => setDoctorForm({ ...doctorForm, password: e.target.value })}
                      required={!isEditingDoctor}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Spesialisasi Medis</label>
                    <select 
                      className="form-control"
                      value={doctorForm.spesialisasi}
                      onChange={(e) => setDoctorForm({ ...doctorForm, spesialisasi: e.target.value })}
                    >
                      <option value="Spesialis Umum">Spesialis Umum</option>
                      <option value="Spesialis Anak (Pediatri)">Spesialis Anak (Pediatri)</option>
                      <option value="Spesialis Kandungan (Obgyn)">Spesialis Kandungan (Obgyn)</option>
                      <option value="Spesialis Penyakit Dalam">Spesialis Penyakit Dalam</option>
                      <option value="Spesialis THT">Spesialis THT</option>
                      <option value="Spesialis Kulit & Kelamin">Spesialis Kulit & Kelamin</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Jadwal Praktek</label>
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder="Senin - Jumat, 09:00 - 15:00"
                      value={doctorForm.jadwal_praktek}
                      onChange={(e) => setDoctorForm({ ...doctorForm, jadwal_praktek: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-ghost" onClick={() => setShowDoctorModal(false)}>Batal</button>
                  <button type="submit" className="btn btn-primary">{isEditingDoctor ? 'Simpan Perubahan' : 'Tambah Dokter'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
