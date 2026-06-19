import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Bell,
  Trash2,
  LogOut,
  LayoutDashboard,
  Hospital,
  Phone,
  Activity,
  MapPin,
  Key
} from 'lucide-react';

// ==========================================
// ADMIN DASHBOARD - COMPLETE FIXED CODE
// ==========================================
// Yeh admin ka control panel hai. Yahan se admin:
// 1. Hospitals add/delete kar sakta hai
// 2. Emergency alerts bhej sakta hai
// 3. City-wide alerts dekh sakta hai
// 4. Naye hospital ke liye secret token generate hoga (staff registration ke liye)
// ==========================================

function AdminDashboard() {

  // ==========================================
  // STATE VARIABLES (Data store karne ke liye)
  // ==========================================
  
  const navigate = useNavigate();  // Page navigate karne ke liye

  const [hospitals, setHospitals] = useState([]);      // Sare hospitals ki list
  const [alerts, setAlerts] = useState([]);            // Sare emergency alerts

  const [message, setMessage] = useState('');           // Success ya error message
  const [messageType, setMessageType] = useState('');   // 'success' ya 'error'

  const [activeTab, setActiveTab] = useState('hospitals');   // Active tab
  const [showForm, setShowForm] = useState(false);           // Add hospital form dikhana hai ya nahi

  const [loading, setLoading] = useState(false);             // Loading state

  const [broadcastMessage, setBroadcastMessage] = useState('');   // Alert message
  const [selectedHospital, setSelectedHospital] = useState('all'); // Alert kis hospital ko bhejna hai

  // Naya hospital add karne ke liye form data
  const [newHospital, setNewHospital] = useState({
    name: '',
    nameUr: '',
    type: 'General',
    phone: '',
    icuTotal: 10,
    icuAvailable: 5,
    ventTotal: 5,
    ventAvailable: 2,
    blood: '',
    departments: '',
    address: '',
    city: 'Mandi Bahauddin'
  });

  // ==========================================
  // CHECK KARO KE ADMIN LOGGED IN HAI YA NAHI
  // ==========================================
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user || user.role !== 'admin') {
      navigate('/');
    }
  }, [navigate]);

  // ==========================================
  // FETCH HOSPITALS - DATABASE SE HOSPITALS LAO
  // ==========================================
  
  const fetchHospitals = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/hospitals/all');
      const result = await response.json();
      
      const data = result.hospitals || [];
      
      // Har hospital ke liye 'id' field banao
      const normalizedData = data.map(h => ({
        ...h,
        id: h._id || h.id
      }));
      
      setHospitals(normalizedData);
      localStorage.setItem('crisisconnect_hospitals', JSON.stringify(normalizedData));
      
    } catch (error) {
      console.log("Error fetching hospitals, using cache:", error);
      const cache = JSON.parse(localStorage.getItem('crisisconnect_hospitals') || '[]');
      setHospitals(cache);
    }
  };

  // ==========================================
  // FETCH ALERTS - LOCAL STORAGE SE ALERTS LAO
  // ==========================================
  
  const fetchAlerts = async () => {
    const savedAlerts = JSON.parse(localStorage.getItem('crisisconnect_alerts') || '[]');
    setAlerts(savedAlerts);
  };

  // ==========================================
  // FIRST LOAD - JAB PAGE PEHLI BAAR KHULE
  // ==========================================
  
  useEffect(() => {
    fetchHospitals();
    fetchAlerts();

    const hospitalInterval = setInterval(fetchHospitals, 3000);
    const alertInterval = setInterval(fetchAlerts, 3000);

    return () => {
      clearInterval(hospitalInterval);
      clearInterval(alertInterval);
    };
  }, []);

  // ==========================================
  // ✅ GENERATE SECRET TOKEN (Hospital staff registration ke liye)
  // ==========================================
  
  const generateSecretToken = (hospitalName) => {
    // Hospital name ke first 3 letters (uppercase mein)
    const prefix = hospitalName.substring(0, 3).toUpperCase();
    // Random 3-digit number
    const randomNum = Math.floor(100 + Math.random() * 900);
    return `${prefix}${randomNum}`;
  };

  // ==========================================
  // ADD HOSPITAL - NAYA HOSPITAL ADD KARO (WITH SECRET TOKEN)
  // ==========================================
  
  const handleAddHospital = async (e) => {
    e.preventDefault();
    setLoading(true);

    // ✅ Pehle secret token generate karo
    const secretToken = generateSecretToken(newHospital.name);

    const hospitalData = {
      name: newHospital.name,
      nameUr: newHospital.nameUr,
      type: newHospital.type,
      phone: newHospital.phone,
      icuTotal: parseInt(newHospital.icuTotal),
      icuAvailable: parseInt(newHospital.icuAvailable),
      ventTotal: parseInt(newHospital.ventTotal),
      ventAvailable: parseInt(newHospital.ventAvailable),
      blood: newHospital.blood.split(',').map(b => b.trim()),
      departments: newHospital.departments.split(',').map(d => d.trim()),
      address: newHospital.address,
      city: newHospital.city || "Mandi Bahauddin",
      secretToken: secretToken  // ✅ Add secret token
    };

    try {
      const response = await fetch('http://localhost:5000/api/hospitals/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hospitalData)
      });
      
      const result = await response.json();
      console.log("Add response:", result);
      
      // ✅ Show secret token to admin in a popup
      alert(`🏥 Hospital added successfully!\n\n🔑 SECRET TOKEN for staff registration: ${secretToken}\n\n⚠️ Please share this token only with your hospital staff. They will need it to register as hospital staff.`);
      
      setMessageType('success');
      setMessage(`✅ ${newHospital.name} added! Token: ${secretToken}`);
      
      // Clear form
      setNewHospital({
        name: '', nameUr: '', type: 'General', phone: '',
        icuTotal: 10, icuAvailable: 5, ventTotal: 5, ventAvailable: 2,
        blood: '', departments: '', address: '', city: 'Mandi Bahauddin'
      });
      setShowForm(false);
      
      // Refresh hospitals list
      await fetchHospitals();
      
    } catch (error) {
      console.log("Offline mode or error:", error);
      setMessageType('success');
      setMessage(`✅ ${newHospital.name} added! Token: ${secretToken} (Offline mode)`);
      setShowForm(false);
    }
    
    setLoading(false);
    setTimeout(() => setMessage(''), 5000);  // 5 second baad message gayab
  };

  // ==========================================
  // DELETE HOSPITAL - HOSPITAL DELETE KARO
  // ==========================================
  
  const handleDeleteHospital = async (id) => {
    const confirmDelete = window.confirm('⚠️ Are you sure you want to delete this hospital?\n\nThis will also remove it from user dashboard and hospital staff will no longer be able to access it.');
    if (!confirmDelete) return;
    
    setLoading(true);
    
    try {
      await fetch(`http://localhost:5000/api/hospitals/delete/${id}`, {
        method: 'DELETE',
      });
      
      localStorage.removeItem('crisisconnect_hospitals_cache');
      localStorage.removeItem('crisisconnect_hospitals');
      
      await fetchHospitals();
      
      setMessageType('success');
      setMessage('✅ Hospital deleted successfully!');
      
    } catch (error) {
      console.log("Delete error:", error);
      setMessageType('error');
      setMessage('❌ Delete failed');
    }
    
    setLoading(false);
    setTimeout(() => setMessage(''), 3000);
  };

  // ==========================================
  // SEND ALERT - EMERGENCY ALERT BHEJO
  // ==========================================
  
  const handleSendAlert = async () => {
    if (!broadcastMessage.trim()) {
      setMessageType('error');
      setMessage('❌ Please write alert message');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/hospitals/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedHospital === 'all' ? 'all' : 'hospital',
          id: selectedHospital === 'all' ? null : selectedHospital,
          message: broadcastMessage
        })
      });
      
      const result = await response.json();
      console.log("Broadcast response:", result);
      
      // Local storage mein bhi save karo (admin ke liye display)
      const targetHospitalName = selectedHospital === 'all' 
        ? 'All Hospitals' 
        : hospitals.find(h => (h.id || h._id) == selectedHospital)?.name || 'Specific Hospital';
      
      const localAlert = {
        id: Date.now(),
        message: broadcastMessage,
        hospital: targetHospitalName,
        status: 'active',
        time: new Date().toLocaleTimeString()
      };
      
      const oldAlerts = JSON.parse(localStorage.getItem('crisisconnect_alerts') || '[]');
      const updatedAlerts = [localAlert, ...oldAlerts];
      localStorage.setItem('crisisconnect_alerts', JSON.stringify(updatedAlerts));
      setAlerts(updatedAlerts);
      
      const hospitalCount = selectedHospital === 'all' ? hospitals.length : 1;
      setMessageType('success');
      setMessage(`✅ Alert sent to ${hospitalCount} hospital(s)!`);
      setBroadcastMessage('');
      
    } catch (error) {
      console.log("Backend error, saving locally only:", error);
      
      const localAlert = {
        id: Date.now(),
        message: broadcastMessage,
        hospital: selectedHospital === 'all' ? 'All Hospitals' : 'Selected Hospital',
        status: 'active',
        time: new Date().toLocaleTimeString()
      };
      
      const oldAlerts = JSON.parse(localStorage.getItem('crisisconnect_alerts') || '[]');
      const updatedAlerts = [localAlert, ...oldAlerts];
      localStorage.setItem('crisisconnect_alerts', JSON.stringify(updatedAlerts));
      setAlerts(updatedAlerts);
      
      setMessageType('success');
      setMessage('✅ Alert saved locally (offline mode)');
      setBroadcastMessage('');
    }
    
    setLoading(false);
    setTimeout(() => setMessage(''), 3000);
  };

  // ==========================================
  // TOTALS - STATS KE LIYE
  // ==========================================
  
  const totalHospitals = hospitals.length;
  
  const totalBeds = hospitals.reduce((total, item) => {
    return total + Number(item.icuAvailable || 0);
  }, 0);
  
  const activeAlerts = alerts.filter(item => item.status === 'active').length;

  // ==========================================
  // RENDER - UI JO SCREEN PAR DIKHEGA
  // ==========================================
  
  return (
    <div style={styles.container}>
      {/* Background decorative circles */}
      <div style={styles.orb1}></div>
      <div style={styles.orb2}></div>

      {/* ========================================== */}
      {/* SIDEBAR - LEFT SIDE MENU */}
      {/* ========================================== */}
      
      <aside style={styles.sidebar}>
        <div>
          {/* Logo section */}
          <div style={styles.logoBox}>
            <div style={styles.logo}>🚑</div>
            <div>
              <h2 style={styles.logoTitle}>CrisisConnect</h2>
              <p style={styles.logoSub}>Admin Panel</p>
            </div>
          </div>

          {/* Menu buttons */}
          <div style={styles.menu}>
            <button
              onClick={() => setActiveTab('hospitals')}
              style={{
                ...styles.menuBtn,
                ...(activeTab === 'hospitals' ? styles.activeBtn : {})
              }}
            >
              <Building2 size={18} />
              Manage Hospitals
            </button>

            <button
              onClick={() => setActiveTab('alerts')}
              style={{
                ...styles.menuBtn,
                ...(activeTab === 'alerts' ? styles.activeBtn : {})
              }}
            >
              <Bell size={18} />
              Send Alerts
            </button>
          </div>
        </div>

        {/* Bottom buttons */}
        <div style={styles.bottomBtns}>
          <Link to="/dashboard" style={styles.linkBtn}>
            <LayoutDashboard size={16} />
            User Dashboard
          </Link>
          <Link to="/" onClick={() => localStorage.clear()} style={styles.logoutBtn}>
            <LogOut size={16} />
            Logout
          </Link>
        </div>
      </aside>

      {/* ========================================== */}
      {/* MAIN CONTENT - RIGHT SIDE */}
      {/* ========================================== */}
      
      <div style={styles.main}>
        {/* Top bar with live status */}
        <div style={styles.topBar}>
          <div style={styles.liveBox}>🟢 System Running</div>
          <div style={styles.date}>{new Date().toDateString()}</div>
        </div>

        {/* Success/Error message */}
        {message && (
          <div style={messageType === 'success' ? styles.success : styles.error}>
            {message}
          </div>
        )}

        {/* Stats cards */}
        <div style={styles.cardGrid}>
          <div style={styles.card}>
            <div style={styles.cardIcon}>🏥</div>
            <h2 style={styles.cardNumber}>{totalHospitals}</h2>
            <p style={styles.cardText}>Hospitals</p>
          </div>
          <div style={styles.card}>
            <div style={styles.cardIcon}>🛏️</div>
            <h2 style={styles.cardNumber}>{totalBeds}</h2>
            <p style={styles.cardText}>ICU Beds</p>
          </div>
          <div style={styles.card}>
            <div style={styles.cardIcon}>🚨</div>
            <h2 style={styles.cardNumber}>{activeAlerts}</h2>
            <p style={styles.cardText}>Active Alerts</p>
          </div>
        </div>

        {/* ========================================== */}
        {/* TAB 1: HOSPITALS MANAGEMENT */}
        {/* ========================================== */}
        
        {activeTab === 'hospitals' && (
          <div style={styles.section}>
            <div style={styles.sectionTop}>
              <div>
                <h2 style={styles.heading}>Manage Hospitals</h2>
                <p style={styles.sub}>Add or remove hospitals</p>
              </div>
              <button onClick={() => setShowForm(!showForm)} style={styles.addBtn}>
                {showForm ? '− Close' : '+ Add Hospital'}
              </button>
            </div>

            {/* Add Hospital Form */}
            {showForm && (
              <form onSubmit={handleAddHospital} style={styles.form}>
                <div style={styles.row}>
                  <input
                    type="text"
                    placeholder="Hospital Name (English)"
                    value={newHospital.name}
                    onChange={(e) => setNewHospital({ ...newHospital, name: e.target.value })}
                    required
                    style={styles.input}
                  />
                  <input
                    type="text"
                    placeholder="Hospital Name (Urdu)"
                    value={newHospital.nameUr}
                    onChange={(e) => setNewHospital({ ...newHospital, nameUr: e.target.value })}
                    style={styles.input}
                  />
                </div>

                <div style={styles.row}>
                  <input
                    type="text"
                    placeholder="Phone Number"
                    value={newHospital.phone}
                    onChange={(e) => setNewHospital({ ...newHospital, phone: e.target.value })}
                    style={styles.input}
                  />
                  <select
                    value={newHospital.type}
                    onChange={(e) => setNewHospital({ ...newHospital, type: e.target.value })}
                    style={styles.input}
                  >
                    <option>General</option>
                    <option>Pediatric</option>
                    <option>Maternity</option>
                    <option>Emergency</option>
                  </select>
                </div>

                <div style={styles.row}>
                  <input
                    type="number"
                    placeholder="Total ICU Beds"
                    value={newHospital.icuTotal}
                    onChange={(e) => setNewHospital({ ...newHospital, icuTotal: e.target.value })}
                    style={styles.input}
                  />
                  <input
                    type="number"
                    placeholder="Available ICU Beds"
                    value={newHospital.icuAvailable}
                    onChange={(e) => setNewHospital({ ...newHospital, icuAvailable: e.target.value })}
                    style={styles.input}
                  />
                  <input
                    type="number"
                    placeholder="Total Ventilators"
                    value={newHospital.ventTotal}
                    onChange={(e) => setNewHospital({ ...newHospital, ventTotal: e.target.value })}
                    style={styles.input}
                  />
                  <input
                    type="number"
                    placeholder="Available Ventilators"
                    value={newHospital.ventAvailable}
                    onChange={(e) => setNewHospital({ ...newHospital, ventAvailable: e.target.value })}
                    style={styles.input}
                  />
                </div>

                <div style={styles.row}>
                  <input
                    type="text"
                    placeholder="Blood Types (O+, A+, B+, AB+)"
                    value={newHospital.blood}
                    onChange={(e) => setNewHospital({ ...newHospital, blood: e.target.value })}
                    style={styles.input}
                  />
                  <input
                    type="text"
                    placeholder="Departments (Emergency, ICU)"
                    value={newHospital.departments}
                    onChange={(e) => setNewHospital({ ...newHospital, departments: e.target.value })}
                    style={styles.input}
                  />
                </div>

                <div style={styles.row}>
                  <input
                    type="text"
                    placeholder="City"
                    value={newHospital.city}
                    onChange={(e) => setNewHospital({ ...newHospital, city: e.target.value })}
                    style={styles.input}
                  />
                  <input
                    type="text"
                    placeholder="Address"
                    value={newHospital.address}
                    onChange={(e) => setNewHospital({ ...newHospital, address: e.target.value })}
                    style={styles.input}
                  />
                </div>

                {/* ✅ Show token format info */}
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '10px', textAlign: 'center' }}>
                  🔑 Secret Token will be auto-generated (e.g., DHQ123, CIT456)
                </div>

                <button type="submit" style={styles.saveBtn} disabled={loading}>
                  {loading ? 'Saving...' : '✓ Save Hospital'}
                </button>
              </form>
            )}

            {/* Hospitals List */}
            <div style={styles.list}>
              {hospitals.map((item) => (
                <div key={item.id || item._id} style={styles.hospitalCard}>
                  <div style={{ flex: 1 }}>
                    <div style={styles.nameRow}>
                      <h3 style={styles.hospitalName}>{item.name}</h3>
                      <span style={styles.tag}>{item.type}</span>
                      {/* ✅ Show secret token badge */}
                      {item.secretToken && (
                        <span style={styles.tokenBadge}>
                          <Key size={12} /> {item.secretToken}
                        </span>
                      )}
                    </div>
                    <p style={styles.urdu}>{item.nameUr}</p>
                    <div style={styles.infoRow}>
                      <span style={styles.info}>
                        <Activity size={13} />
                        ICU: {item.icuAvailable}/{item.icuTotal}
                      </span>
                      <span style={styles.info}>
                        <Hospital size={13} />
                        Vent: {item.ventAvailable}/{item.ventTotal}
                      </span>
                      <span style={styles.info}>
                        <Phone size={13} />
                        {item.phone}
                      </span>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteHospital(item.id || item._id)} style={styles.deleteBtn}>
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              ))}
            </div>
            
            {/* ✅ Info note about secret token */}
            <div style={styles.infoNote}>
              <p>📌 <strong>How to use Secret Token?</strong></p>
              <p>When hospital staff registers, they will need this token. Share it only with authorized staff members.</p>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 2: SEND ALERTS */}
        {/* ========================================== */}
        
        {activeTab === 'alerts' && (
          <div style={styles.section}>
            <h2 style={styles.heading}>Emergency Alert System</h2>
            <p style={styles.sub}>Send emergency message to hospitals</p>

            <select
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              style={styles.select}
            >
              <option value="all">🚨 ALL Hospitals</option>
              {hospitals.map((item) => (
                <option key={item.id || item._id} value={item.id || item._id}>
                  🏥 {item.name}
                </option>
              ))}
            </select>

            <textarea
              placeholder="Write emergency alert message..."
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              style={styles.textarea}
            />

            <button onClick={handleSendAlert} style={styles.alertBtn} disabled={loading}>
              {loading ? 'Sending...' : '🚨 Send Emergency Alert'}
            </button>

            <div style={styles.alertList}>
              <h4 style={{ marginBottom: '12px', color: '#1e3a8a' }}>📋 Alert History</h4>
              {alerts.length === 0 ? (
                <p style={{ color: '#64748b', textAlign: 'center' }}>No alerts sent yet</p>
              ) : (
                alerts.map((item) => (
                  <div key={item.id} style={styles.alertCard}>
                    <div>
                      <div style={styles.alertTop}>
                        <MapPin size={14} />
                        <span>{item.hospital === 'all' ? 'All Hospitals' : item.hospital}</span>
                      </div>
                      <p style={styles.alertMessage}>{item.message}</p>
                    </div>
                    <div style={styles.alertTime}>{item.time}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// STYLES - SAB KUCH ALAG ALAG LINE MEIN (Easy to read)
// ==========================================

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 40%, #a7f3d0 100%)',
    position: 'relative',
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute',
    width: '500px',
    height: '500px',
    background: 'radial-gradient(circle, rgba(147,197,253,0.3), transparent)',
    top: '-150px',
    right: '-150px'
  },
  orb2: {
    position: 'absolute',
    width: '400px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(191,219,254,0.3), transparent)',
    bottom: '-100px',
    left: '100px'
  },
  sidebar: {
    width: '270px',
    background: 'rgba(255,255,255,0.75)',
    backdropFilter: 'blur(12px)',
    borderRight: '1px solid #dbeafe',
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    zIndex: 5
  },
  logoBox: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    marginBottom: '30px'
  },
  logo: { fontSize: '28px' },
  logoTitle: { margin: 0, color: '#1e3a8a' },
  logoSub: { margin: 0, fontSize: '13px', color: '#64748b' },
  menu: { display: 'flex', flexDirection: 'column', gap: '10px' },
  menuBtn: {
    border: 'none',
    background: 'transparent',
    padding: '14px',
    borderRadius: '14px',
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    cursor: 'pointer',
    fontWeight: '600',
    color: '#1e3a8a'
  },
  activeBtn: { background: '#1e3a8a', color: 'white' },
  bottomBtns: { display: 'flex', flexDirection: 'column', gap: '10px' },
  linkBtn: {
    background: 'white',
    padding: '12px',
    borderRadius: '12px',
    textDecoration: 'none',
    display: 'flex',
    gap: '8px',
    justifyContent: 'center',
    color: '#1e3a8a',
    fontWeight: '600'
  },
  logoutBtn: {
    background: '#fee2e2',
    padding: '12px',
    borderRadius: '12px',
    textDecoration: 'none',
    display: 'flex',
    gap: '8px',
    justifyContent: 'center',
    color: '#dc2626',
    fontWeight: '600'
  },
  main: { 
    flex: 1, 
    padding: '30px', 
    overflowY: 'auto', 
    zIndex: 5 
  },
  topBar: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    marginBottom: '24px'
   },
  liveBox: { 
    background: 'white', 
    padding: '10px 16px', 
    borderRadius: '30px', 
    fontSize: '13px', 
    fontWeight: '600', 
    color: '#1e3a8a' 
  },
  date: { 
    color: '#1e3a8a', 
    fontWeight: '600' 
  },
  success: { 
    background: '#1e3a8a', 
    color: 'white', 
    padding: '14px', 
    borderRadius: '14px', 
    marginBottom: '20px'
   },
  error: { 
    background: '#dc2626', 
    color: 'white', 
    padding: '14px', 
    borderRadius: '14px', 
    marginBottom: '20px' 
  },
  cardGrid: { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(3,1fr)',
     gap: '20px', 
     marginBottom: '30px'
     },
  card: { 
    background: 'rgba(255,255,255,0.7)', 
    backdropFilter: 'blur(10px)', 
    borderRadius: '24px', 
    padding: '30px', 
    textAlign: 'center' 
  },
  cardIcon: { 
    fontSize: '30px', 
    marginBottom: '10px'
   },
  cardNumber: { 
    margin: 0, 
    fontSize: '36px', 
    color: '#1e3a8a' 
  },
  cardText: { 
    margin: '6px 0 0', 
    color: '#64748b' 
  },
  section: { 
    background: 'rgba(255,255,255,0.6)', 
    backdropFilter: 'blur(10px)', 
    borderRadius: '24px', 
    padding: '24px' 
  },
  sectionTop: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: '20px' 
  },
  heading: { 
    margin: 0, 
    color: '#1e3a8a' 
  },
  sub: { 
    marginTop: '4px', 
    color: '#64748b' 
  },
  addBtn: { 
    border: 'none', 
    background: '#1e3a8a', 
    color: 'white', 
    padding: '12px 18px', 
    borderRadius: '14px', 
    cursor: 'pointer', 
    fontWeight: '600'
   },
  form: { 
    background: 'white', 
    padding: '20px', 
    borderRadius: '20px', 
    marginBottom: '20px' 
  },
  row: { 
    display: 'flex', 
    gap: '14px', 
    marginBottom: '14px', 
    flexWrap: 'wrap'
   },
  input: { 
    flex: 1, 
    padding: '12px', 
    borderRadius: '12px', 
    border: '1px solid #cbd5e1', 
    fontSize: '14px'
   },
  saveBtn: { 
    border: 'none', 
    background: '#2563eb', 
    color: 'white', 
    padding: '12px 20px', 
    borderRadius: '12px', 
    cursor: 'pointer', 
    fontWeight: '600', 
    width: '100%' 
  },
  list: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '14px', 
    maxHeight: '500px', 
    overflowY: 'auto' 
  },
  hospitalCard: { 
    background: 'white', 
    padding: '18px', 
    borderRadius: '18px', 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    flexWrap: 'wrap',
     gap: '10px' 
    },
  nameRow: { 
    display: 'flex', 
    gap: '10px', 
    alignItems: 'center', 
    flexWrap: 'wrap'
   },
  hospitalName: { 
    margin: 0, 
    color: '#1e3a8a'
   },
  tag: { 
    background: '#dbeafe', 
    padding: '4px 10px', 
    borderRadius: '10px', 
    fontSize: '12px'
   },
  tokenBadge: { 
    background: '#fef3c7', 
    color: '#d97706', 
    padding: '4px 10px', 
    borderRadius: '10px', 
    fontSize: '11px', 
    display: 'inline-flex', 
    alignItems: 'center', 
    gap: '4px' 
  },
  urdu: { 
    margin: '4px 0', 
    color: '#64748b', 
    fontSize: '13px' 
  },
  infoRow: { 
    display: 'flex', 
    gap: '16px', 
    marginTop: '10px', 
    flexWrap: 'wrap' 
  },
  info: { 
    display: 'flex', 
    gap: '5px', 
    alignItems: 'center', 
    fontSize: '13px', 
    color: '#475569' 
  },
  deleteBtn: { 
    border: 'none', 
    background: '#fee2e2', 
    color: '#dc2626', 
    padding: '10px 14px', 
    borderRadius: '12px', 
    cursor: 'pointer', 
    display: 'flex', 
    gap: '6px', 
    alignItems: 'center'
   },
  select: {
     width: '100%', 
     padding: '14px', 
     borderRadius: '14px', 
     border: '1px solid #cbd5e1', 
     marginBottom: '16px', 
     fontSize: '14px'
     },
  textarea: { 
    width: '100%', 
    height: '140px', 
    padding: '16px', 
    borderRadius: '16px', 
    border: '1px solid #cbd5e1', 
    resize: 'none', 
    marginBottom: '16px', 
    boxSizing: 'border-box', 
    fontSize: '14px', 
    fontFamily: 'inherit'
   },
  alertBtn: { 
    border: 'none', 
    background: '#dc2626', 
    color: 'white', 
    padding: '14px', 
    borderRadius: '16px', 
    cursor: 'pointer', 
    fontWeight: '700', 
    width: '100%'
   },
  alertList: {
     marginTop: '24px', 
     display: 'flex', 
     flexDirection: 'column', 
     gap: '12px'
     },
  alertCard: {
     background: 'white', 
     borderRadius: '16px', 
     padding: '16px', 
     display: 'flex', 
     justifyContent: 'space-between', 
     alignItems: 'center', 
     flexWrap: 'wrap', 
     gap: '10px' 
    },
  alertTop: {
     display: 'flex', 
     alignItems: 'center', 
     gap: '6px', 
     color: '#1e3a8a', 
     fontSize: '13px'
     },
  alertMessage: {
     marginTop: '6px', 
     fontSize: '14px'
     },
  alertTime: { 
    fontSize: '12px', 
    color: '#64748b' 
  },
  infoNote: { 
    marginTop: '20px', 
    padding: '12px', 
    background: '#fef3c7', 
    borderRadius: '12px', 
    fontSize: '12px', 
    color: '#92400e' 
  }
};

export default AdminDashboard;