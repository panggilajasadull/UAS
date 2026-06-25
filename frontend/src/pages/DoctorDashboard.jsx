import React, { useState, useEffect, useRef } from 'react';

export default function DoctorDashboard({ token }) {
  const [activeTab, setActiveTab] = useState('appointments');
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Medical Record modal/state
  const [selectedAptForRecord, setSelectedAptForRecord] = useState(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [resep, setResep] = useState('');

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
      if (activeTab === 'appointments') {
        const res = await fetch('/api/appointments', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setAppointments(data);
      } else if (activeTab === 'records') {
        const res = await fetch('/api/medical-records', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setRecords(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/appointments/${id}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess(`Jadwal janji temu berhasil diperbarui menjadi: ${status}`);
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    if (!diagnosis || !resep) return;

    try {
      const res = await fetch('/api/medical-records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          appointment_id: selectedAptForRecord.id,
          diagnosis,
          resep
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess('Rekam medis berhasil disimpan dan konsultasi dinyatakan selesai.');
      setSelectedAptForRecord(null);
      setDiagnosis('');
      setResep('');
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
          className={`sidebar-btn ${activeTab === 'appointments' ? 'active' : ''}`}
          onClick={() => setActiveTab('appointments')}
        >
          <span>🗓️</span> Janji Konsultasi
        </button>
        <button 
          className={`sidebar-btn ${activeTab === 'records' ? 'active' : ''}`}
          onClick={() => setActiveTab('records')}
        >
          <span>📄</span> Catatan Rekam Medis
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

        {/* Tab 1: Appointments */}
        {activeTab === 'appointments' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Kelola Janji Konsultasi Pasien</h2>
                <p>Terima pengajuan janji temu pasien baru, lakukan sesi chat konsultasi, dan buat diagnosis medis.</p>
              </div>
            </div>

            {loading && <p>Memuat janji temu medis...</p>}

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Nama Pasien</th>
                    <th>No. HP Pasien</th>
                    <th>Waktu Konsultasi</th>
                    <th>Status Janji</th>
                    <th>Pembayaran</th>
                    <th>Aksi / Kelola</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt) => (
                    <tr key={apt.id}>
                      <td style={{ fontWeight: 'bold' }}>{apt.nama_pasien}</td>
                      <td>{apt.no_hp_pasien || '-'}</td>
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
                        {apt.status === 'Pending' && (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button 
                              className="btn btn-primary"
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              onClick={() => handleUpdateStatus(apt.id, 'Approved')}
                            >
                              Setujui
                            </button>
                            <button 
                              className="btn btn-outline"
                              style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--status-rejected)', borderColor: 'var(--status-rejected)' }}
                              onClick={() => handleUpdateStatus(apt.id, 'Rejected')}
                            >
                              Tolak
                            </button>
                          </div>
                        )}

                        {apt.status === 'Approved' && (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {apt.status_pembayaran === 'Paid' ? (
                              <>
                                <button 
                                  className="btn btn-secondary"
                                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                  onClick={() => setActiveChatAppointment(apt)}
                                >
                                  💬 Chat Konsultasi
                                </button>
                                <button 
                                  className="btn btn-primary"
                                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                  onClick={() => setSelectedAptForRecord(apt)}
                                >
                                  📝 Isi Rekam Medis
                                </button>
                              </>
                            ) : (
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Menunggu Pembayaran Pasien</span>
                            )}
                          </div>
                        )}

                        {apt.status === 'Completed' && (
                          <button 
                            className="btn btn-ghost"
                            style={{ padding: '6px 12px', fontSize: '0.8rem', border: '1px solid var(--border-color)' }}
                            onClick={() => setActiveChatAppointment(apt)}
                          >
                            👁️ Lihat Chat Sesi
                          </button>
                        )}

                        {apt.status === 'Rejected' && (
                          <span style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Telah ditolak</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {appointments.length === 0 && !loading && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada riwayat janji temu dengan pasien.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Records */}
        {activeTab === 'records' && (
          <div className="fade-in">
            <div className="page-header">
              <div>
                <h2>Riwayat Catatan Rekam Medis</h2>
                <p>Riwayat diagnosis dan penulisan resep yang telah Anda berikan kepada pasien</p>
              </div>
            </div>

            {loading && <p>Memuat catatan medis...</p>}

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Pasien</th>
                    <th>Tgl. Lahir</th>
                    <th>Diagnosis</th>
                    <th>Resep</th>
                    <th>Tanggal Input</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec) => (
                    <tr key={rec.id}>
                      <td style={{ fontWeight: 'bold' }}>{rec.nama_pasien}</td>
                      <td>{rec.tanggal_lahir || '-'}</td>
                      <td style={{ fontWeight: 500 }}>{rec.diagnosis}</td>
                      <td style={{ fontStyle: 'italic' }}>{rec.resep}</td>
                      <td>{rec.tanggal}</td>
                    </tr>
                  ))}
                  {records.length === 0 && !loading && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Anda belum pernah membuat catatan rekam medis.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal: Write Medical Record */}
        {selectedAptForRecord && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3>Buat Rekam Medis Pasien</h3>
                <button className="close-btn" onClick={() => setSelectedAptForRecord(null)}>&times;</button>
              </div>
              <form onSubmit={handleCreateRecord}>
                <div className="modal-body">
                  <p style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
                    Masukkan diagnosis & resep obat untuk menyelesaikan sesi konsultasi:
                  </p>
                  
                  <div style={{ padding: '12px', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', marginBottom: '16px', fontSize: '0.9rem' }}>
                    <div>Pasien: <strong>{selectedAptForRecord.nama_pasien}</strong></div>
                    <div>Tanggal Konsultasi: <strong>{selectedAptForRecord.tanggal_konsultasi}</strong></div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Diagnosis Medis</label>
                    <textarea 
                      className="form-control"
                      placeholder="Masukkan diagnosis keluhan pasien..."
                      rows="3"
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Resep Obat</label>
                    <textarea 
                      className="form-control"
                      placeholder="Contoh: Paracetamol 500mg 3x1 sehari setelah makan..."
                      rows="3"
                      value={resep}
                      onChange={(e) => setResep(e.target.value)}
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-ghost" onClick={() => setSelectedAptForRecord(null)}>Batal</button>
                  <button type="submit" className="btn btn-primary">Simpan & Selesaikan</button>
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
                    <span style={{ fontSize: '1.25rem' }}>💬</span> Ruang Konsultasi Medis (Dokter)
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Berkonsultasi dengan Pasien: <strong>{activeChatAppointment.nama_pasien}</strong>
                  </span>
                </div>
                <button className="close-btn" onClick={() => setActiveChatAppointment(null)}>&times;</button>
              </div>
              <div className="modal-body" style={{ padding: 0 }}>
                <div className="chat-container">
                  <div className="chat-messages">
                    {chatMessages.map((msg) => {
                      const isMe = msg.sender_role === 'dokter';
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
                        <p>Sesi chat terhubung. Silakan tanyakan keluhan pasien dan mulailah diagnosa.</p>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {activeChatAppointment.status === 'Completed' ? (
                    <div style={{ padding: '16px', backgroundColor: 'var(--bg-primary)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500, borderTop: '1px solid var(--border-color)' }}>
                      🔒 Sesi konsultasi ini telah selesai dan ditutup.
                    </div>
                  ) : (
                    <form onSubmit={handleSendMessage} className="chat-input-area">
                      <input 
                        type="text" 
                        className="form-control chat-input" 
                        placeholder="Tulis pesan diagnosa atau anjuran Anda..."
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
