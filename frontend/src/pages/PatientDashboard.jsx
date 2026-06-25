import React, { useState, useEffect, useRef } from 'react';

export default function PatientDashboard({ token }) {
  const [activeTab, setActiveTab] = useState('doctors');
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [payments, setPayments] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Booking modal/state
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState('');

  // Payment modal/state
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');

  // Chat modal/state
  const [activeChatAppointment, setActiveChatAppointment] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const chatEndRef = useRef(null);

  // Fetch initial data based on active tab
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Polling chat messages
  useEffect(() => {
    let interval;
    if (activeChatAppointment) {
      fetchChatMessages(activeChatAppointment.id);
      interval = setInterval(() => {
        fetchChatMessages(activeChatAppointment.id);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [activeChatAppointment]);

  // Auto-scroll chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      if (activeTab === 'doctors') {
        const res = await fetch('/api/doctors', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setDoctors(data);
      } else if (activeTab === 'appointments') {
        const res = await fetch('/api/appointments', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setAppointments(data);
      } else if (activeTab === 'records') {
        const res = await fetch('/api/medical-records', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setRecords(data);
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

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!bookingDate) return;

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          doctor_id: selectedDoctor.id,
          tanggal_konsultasi: bookingDate
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess('Janji temu berhasil diajukan! Menunggu persetujuan dokter.');
      setSelectedDoctor(null);
      setBookingDate('');
      setActiveTab('appointments');
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/payments/${selectedPayment.id}/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ metode_pembayaran: paymentMethod })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess('Pembayaran berhasil dikonfirmasi! Dokter akan segera menghubungi.');
      setSelectedPayment(null);
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchChatMessages = async (appointmentId) => {
    try {
      const res = await fetch(`/api/chat/${appointmentId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setChatMessages(data);
      }
    } catch (err) {
      console.error('Error fetching chat:', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatAppointment) return;

    try {
      const res = await fetch(`/api/chat/${activeChatAppointment.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: newMessage })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setChatMessages([...chatMessages, data]);
      setNewMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <button 
          className={`sidebar-btn ${activeTab === 'doctors' ? 'active' : ''}`}
          onClick={() => setActiveTab('doctors')}
        >
          <span>👨‍⚕️</span> Daftar Dokter
        </button>
        <button 
          className={`sidebar-btn ${activeTab === 'appointments' ? 'active' : ''}`}
          onClick={() => setActiveTab('appointments')}
        >
          <span>🗓️</span> Konsultasi Saya
        </button>
        <button 
          className={`sidebar-btn ${activeTab === 'records' ? 'active' : ''}`}
          onClick={() => setActiveTab('records')}
        >
          <span>📄</span> Rekam Medis
        </button>
        <button 
          className={`sidebar-btn ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          <span>💳</span> Riwayat Pembayaran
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

        {/* Tab 1: Doctors */}
        {activeTab === 'doctors' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Pilih Dokter Spesialis</h2>
                <p>Cari dokter yang sesuai kebutuhan medis Anda dan jadwalkan konsultasi</p>
              </div>
            </div>

            {loading && <p>Memuat daftar dokter...</p>}
            
            <div className="cards-grid">
              {doctors.map((doc) => (
                <div key={doc.id} className="doctor-card">
                  <div className="doctor-avatar">🩺</div>
                  <div className="doctor-name">{doc.nama_dokter}</div>
                  <div className="doctor-specialty">{doc.spesialisasi}</div>
                  <div className="doctor-info-item">
                    <span>📅 Jadwal:</span>
                    <span>{doc.jadwal_praktek}</span>
                  </div>
                  <div className="doctor-info-item">
                    <span>📧 Email:</span>
                    <span>{doc.email}</span>
                  </div>
                  
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', marginTop: '20px' }}
                    onClick={() => setSelectedDoctor(doc)}
                  >
                    Buat Janji Konsultasi
                  </button>
                </div>
              ))}
              {doctors.length === 0 && !loading && <p>Tidak ada dokter yang tersedia.</p>}
            </div>
          </div>
        )}

        {/* Tab 2: Appointments */}
        {activeTab === 'appointments' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Daftar Janji Konsultasi</h2>
                <p>Pantau status janji konsultasi Anda. Masuk ke ruang chat setelah disetujui dokter.</p>
              </div>
            </div>

            {loading && <p>Memuat data janji temu...</p>}

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Dokter</th>
                    <th>Spesialisasi</th>
                    <th>Tanggal Konsultasi</th>
                    <th>Status Janji</th>
                    <th>Pembayaran</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt) => (
                    <tr key={apt.id}>
                      <td style={{ fontWeight: 'bold' }}>{apt.nama_dokter}</td>
                      <td>{apt.spesialisasi}</td>
                      <td>{apt.tanggal_konsultasi}</td>
                      <td>
                        <span className={`badge badge-${apt.status.toLowerCase()}`}>
                          {apt.status}
                        </span>
                      </td>
                      <td>
                        {apt.status === 'Pending' || apt.status === 'Rejected' ? (
                          <span style={{ color: 'var(--text-light)' }}>-</span>
                        ) : (
                          <span className={`badge badge-${apt.status_pembayaran === 'Paid' ? 'completed' : 'rejected'}`}>
                            {apt.status_pembayaran === 'Paid' ? 'Lunas' : 'Belum Bayar'}
                          </span>
                        )}
                      </td>
                      <td>
                        {apt.status === 'Approved' ? (
                          apt.status_pembayaran === 'Paid' ? (
                            <button 
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              onClick={() => setActiveChatAppointment(apt)}
                            >
                              💬 Konsultasi Chat
                            </button>
                          ) : (
                            <button 
                              className="btn btn-outline"
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              onClick={() => {
                                setSelectedPayment({ id: apt.payment_id, total_bayar: apt.total_bayar, nama_dokter: apt.nama_dokter });
                              }}
                            >
                              💳 Bayar Invoice
                            </button>
                          )
                        ) : apt.status === 'Completed' ? (
                          <button 
                            className="btn btn-ghost"
                            style={{ padding: '6px 12px', fontSize: '0.8rem', border: '1px solid var(--border-color)' }}
                            onClick={() => setActiveChatAppointment(apt)}
                          >
                            👁️ Lihat Riwayat Chat
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Menunggu approval</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {appointments.length === 0 && !loading && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Anda belum memiliki jadwal janji temu.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Records */}
        {activeTab === 'records' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Riwayat Rekam Medis</h2>
                <p>Lihat rekam medis, hasil diagnosis, dan resep obat dari konsultasi Anda</p>
              </div>
            </div>

            {loading && <p>Memuat rekam medis...</p>}

            <div className="cards-grid">
              {records.map((rec) => (
                <div key={rec.id} className="doctor-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>📅 {rec.tanggal}</span>
                    <span className="badge badge-completed" style={{ fontSize: '0.7rem' }}>Selesai</span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '2px' }}>{rec.nama_dokter}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 500, marginBottom: '16px' }}>{rec.spesialisasi}</p>
                  
                  <div style={{ backgroundColor: 'var(--bg-primary)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '12px' }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Diagnosis</p>
                    <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-main)' }}>{rec.diagnosis}</p>
                  </div>

                  <div style={{ backgroundColor: 'var(--bg-primary)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Resep Obat</p>
                    <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-main)', fontStyle: 'italic' }}>{rec.resep}</p>
                  </div>
                </div>
              ))}
              {records.length === 0 && !loading && (
                <p style={{ color: 'var(--text-muted)' }}>Belum ada riwayat rekam medis tercatat.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Payments */}
        {activeTab === 'payments' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Riwayat Pembayaran</h2>
                <p>Lihat status tagihan konsultasi medis Anda</p>
              </div>
            </div>

            {loading && <p>Memuat data pembayaran...</p>}

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Dokter</th>
                    <th>Tanggal Janji</th>
                    <th>Total Bayar</th>
                    <th>Metode Pembayaran</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((pay) => (
                    <tr key={pay.id}>
                      <td style={{ fontWeight: 'bold' }}>#INV-{pay.id}</td>
                      <td>{pay.nama_dokter}</td>
                      <td>{pay.tanggal_konsultasi}</td>
                      <td style={{ fontWeight: 600 }}>Rp {pay.total_bayar.toLocaleString('id-ID')}</td>
                      <td>{pay.metode_pembayaran || '-'}</td>
                      <td>
                        <span className={`badge badge-${pay.status === 'Paid' ? 'completed' : 'rejected'}`}>
                          {pay.status === 'Paid' ? 'Lunas' : 'Belum Bayar'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {payments.length === 0 && !loading && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada riwayat invoice transaksi.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal: Book Appointment */}
        {selectedDoctor && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3>Buat Janji Konsultasi</h3>
                <button className="close-btn" onClick={() => setSelectedDoctor(null)}>&times;</button>
              </div>
              <form onSubmit={handleBookAppointment}>
                <div className="modal-body">
                  <p style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
                    Anda akan menjadwalkan konsultasi online bersama:
                  </p>
                  <div style={{ padding: '16px', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{selectedDoctor.nama_dokter}</div>
                    <div style={{ color: 'var(--primary)', fontSize: '0.9rem', marginBottom: '8px' }}>{selectedDoctor.spesialisasi}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Jadwal Praktek: {selectedDoctor.jadwal_praktek}</div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Pilih Tanggal & Waktu Konsultasi</label>
                    <input 
                      type="datetime-local" 
                      className="form-control"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-ghost" onClick={() => setSelectedDoctor(null)}>Batal</button>
                  <button type="submit" className="btn btn-primary">Konfirmasi Janji</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Payment Simulator */}
        {selectedPayment && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3>Simulasi Pembayaran Tagihan</h3>
                <button className="close-btn" onClick={() => setSelectedPayment(null)}>&times;</button>
              </div>
              <form onSubmit={handlePay}>
                <div className="modal-body">
                  <div style={{ padding: '16px', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Tagihan Konsultasi Dokter</div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.05rem', margin: '4px 0' }}>{selectedPayment.nama_dokter}</div>
                    <div style={{ borderTop: '1px dashed var(--border-color)', marginTop: '8px', paddingTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 'bold' }}>Total Tagihan:</span>
                      <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Rp {selectedPayment.total_bayar.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Pilih Metode Pembayaran</label>
                    <select 
                      className="form-control"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="Transfer Bank BCA">Transfer Bank (BCA Mandiri)</option>
                      <option value="GoPay / OVO / Dana">E-Wallet (GoPay, OVO, Dana)</option>
                      <option value="Kartu Kredit">Kartu Kredit / Debit</option>
                    </select>
                  </div>

                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    *Ini adalah simulator pembayaran. Uang Anda tidak akan dipotong. Cukup klik tombol di bawah untuk melunasi tagihan.
                  </p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-ghost" onClick={() => setSelectedPayment(null)}>Batal</button>
                  <button type="submit" className="btn btn-primary">Bayar Sekarang</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Chat Consultation Room */}
        {activeChatAppointment && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '700px', width: '100%' }}>
              <div className="modal-header">
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.25rem' }}>💬</span> Ruang Konsultasi Dokter
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Bersama {activeChatAppointment.nama_dokter} ({activeChatAppointment.spesialisasi})
                  </span>
                </div>
                <button className="close-btn" onClick={() => setActiveChatAppointment(null)}>&times;</button>
              </div>
              <div className="modal-body" style={{ padding: 0 }}>
                <div className="chat-container">
                  <div className="chat-messages">
                    {chatMessages.map((msg) => {
                      const isMe = msg.sender_role === 'pasien';
                      return (
                        <div 
                          key={msg.id} 
                          className={`chat-message ${isMe ? 'message-outgoing' : 'message-incoming'}`}
                        >
                          <div style={{ fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '2px', display: isMe ? 'none' : 'block' }}>
                            {msg.sender_name}
                          </div>
                          <div>{msg.message}</div>
                          <div className="message-meta">
                            <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                      );
                    })}
                    {chatMessages.length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--text-light)', margin: 'auto' }}>
                        <p style={{ fontSize: '2rem', marginBottom: '8px' }}>👋</p>
                        <p>Halo! Sesi konsultasi telah dimulai. Silakan ajukan keluhan medis Anda kepada Dokter.</p>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {activeChatAppointment.status === 'Completed' ? (
                    <div style={{ padding: '16px', backgroundColor: 'var(--bg-primary)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500, borderTop: '1px solid var(--border-color)' }}>
                      🔒 Sesi konsultasi ini telah selesai dan ditutup oleh Dokter.
                    </div>
                  ) : (
                    <form onSubmit={handleSendMessage} className="chat-input-area">
                      <input 
                        type="text" 
                        className="form-control chat-input" 
                        placeholder="Tulis pesan konsultasi Anda..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        required
                      />
                      <button type="submit" className="btn btn-primary">Kirim</button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
