// ==========================================
// CRISISCONNECT - HOSPITAL STAFF DASHBOARD
// ==========================================
// Yeh hospital staff ka dashboard hai. Yahan se staff:
// 1. ICU beds update kar sakta hai
// 2. Ventilators update kar sakta hai
// 3. Blood stock update kar sakta hai
// 4. Incoming blood requests dekh sakta hai
// 5. Blood requests accept/reject kar sakta hai
// 6. SOS emergency alerts dekh sakta hai
// 7. Notifications dekh sakta hai
// 8. Alerts resolve (khatam) kar sakta hai
// ==========================================

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function HospitalDashboard() {

    // ==========================================
    // STATE VARIABLES (Data store karne ke liye)
    // ==========================================
    
    // Hospital ka data (ICU, Vents, Blood etc)
    const [hospitalData, setHospitalData] = useState({
        name: "Loading...",
        id: null,
        icuTotal: 0,
        icuAvailable: 0,
        ventTotal: 0,
        ventAvailable: 0,
        blood: {}
    });

    const [message, setMessage] = useState('');           // Success/error message
    const [messageType, setMessageType] = useState('success'); // 'success' ya 'error'
    const [bloodRequests, setBloodRequests] = useState([]); // Incoming blood requests
    
    // Notifications ke liye states
    const [notifications, setNotifications] = useState([]);      // All notifications
    const [showNotifications, setShowNotifications] = useState(false); // Dropdown open/close
    const [alerts, setAlerts] = useState([]);                     // SOS emergency alerts

    // ==========================================
    // FETCH HOSPITAL DATA (Database se hospital ki info lao)
    // ==========================================
    
    const fetchHospitalData = async (hospitalName) => {
        try {
            // Backend se hospital data fetch karo
            const response = await fetch(
                `http://localhost:5000/api/hospitals/byName/${encodeURIComponent(hospitalName)}`
            );

            const data = await response.json();

            console.log("🏥 Logged in hospital data:", data);

            // Agar response successful hai toh data set karo
            if (response.ok && data) {
                setHospitalData({
                    id: data._id,
                    name: data.name,
                    icuTotal: data.icuTotal || 0,
                    icuAvailable: data.icuAvailable !== undefined ? data.icuAvailable : 0,
                    ventTotal: data.ventTotal || 0,
                    ventAvailable: data.ventAvailable !== undefined ? data.ventAvailable : 0,
                    blood: data.blood || {}
                });
            } else {
                setMessageType('error');
                setMessage("❌ Hospital not found");
            }
        } catch (error) {
            console.error("Error fetching hospital:", error);
            setMessageType('error');
            setMessage("❌ Failed to load hospital");
        }
        // 3 second baad message gayab ho jayega
        setTimeout(() => setMessage(''), 3000);
    };

    // ==========================================
    // FETCH BLOOD REQUESTS (Jo is hospital ko aaye hain)
    // ==========================================
    
    const fetchBloodRequests = async (hospitalName) => {
        // Agar hospital name nahi hai toh return karo
        if (!hospitalName || hospitalName === "Loading...") return;

        try {
            console.log("🏥 Fetching requests for hospital:", hospitalName);

            // Sare blood requests fetch karo
            const response = await fetch('http://localhost:5000/api/blood/all');
            const data = await response.json();

            console.log("📋 All requests:", data.requests);

            // Sirf us hospital ke requests filter karo jiska naam match ho
            const myRequests = (data.requests || []).filter(req => {
                const reqHospital = (req.toHospitalName || "").toLowerCase().trim();
                const myHospital = (hospitalName || "").toLowerCase().trim();

                return reqHospital.includes(myHospital) || myHospital.includes(reqHospital);
            });

            console.log("✅ Filtered requests:", myRequests);
            setBloodRequests(myRequests);

        } catch (error) {
            console.error("Error fetching blood requests:", error);
        }
    };

    // ==========================================
    // FETCH NOTIFICATIONS (User ke liye - Broadcast aur Blood request updates)
    // ==========================================
    
    const fetchNotifications = async () => {
        try {
            // Local storage se logged in user ki info lo
            const user = JSON.parse(localStorage.getItem('user'));
            const userEmail = user?.email;
            
            // Agar email nahi hai toh return karo
            if (!userEmail) {
                console.log("No user email found");
                return;
            }
            
            console.log("📢 Fetching notifications for email:", userEmail);
            
            // Backend se notifications fetch karo
            const response = await fetch(`http://localhost:5000/api/notifications/user/${userEmail}`);
            const data = await response.json();
            
            console.log("📢 Notifications received:", data.notifications);
            setNotifications(data.notifications || []);
        } catch (error) {
            console.log("Notifications fetch error:", error);
        }
    };

    // ==========================================
    // FETCH ALERTS (SOS emergency alerts) - Sirf 30 minute ke andar wale
    // ==========================================
    
    const fetchAlerts = async () => {
        // Agar hospital id nahi hai toh fetch mat karo
        if (!hospitalData.id) {
            console.log("No hospital ID yet, skipping alerts fetch");
            return;
        }
        
        try {
            console.log("🚨 Fetching alerts for hospital ID:", hospitalData.id);
            
            // Backend se SOS alerts fetch karo
            const response = await fetch(`http://localhost:5000/api/alerts/hospital/${hospitalData.id}`);
            const data = await response.json();
            
            console.log("🚨 Alerts response:", data);
            setAlerts(data.alerts || []);
        } catch (error) {
            console.log("Alerts fetch error:", error);
        }
    };

    // ==========================================
    // RESOLVE ALERT (Alert ko khatam karne ka button)
    // ==========================================
    
    const resolveAlert = async (alertId) => {
        try {
            // Backend ko resolve request bhejo
            const response = await fetch(`http://localhost:5000/api/alerts/resolve/${alertId}`, {
                method: 'PUT'
            });
            
            if (response.ok) {
                setMessageType('success');
                setMessage("✅ Alert resolved successfully!");
                fetchAlerts(); // Refresh alerts list
            } else {
                setMessageType('error');
                setMessage("❌ Failed to resolve alert");
            }
        } catch (error) {
            console.log("Resolve error:", error);
            setMessageType('error');
            setMessage("❌ Server error");
        }
        // 3 second baad message gayab ho jayega
        setTimeout(() => setMessage(''), 3000);
    };

    // ==========================================
    // MARK NOTIFICATION AS READ
    // ==========================================
    
    const markNotificationAsRead = async (id) => {
        try {
            // Backend ko read request bhejo
            await fetch(`http://localhost:5000/api/notifications/read/${id}`, { method: 'PUT' });
            
            // Local state update karo
            setNotifications(prev => prev.map(n => 
                n._id === id ? { ...n, isRead: true } : n
            ));
        } catch (error) {
            console.log("Mark read error:", error);
        }
    };

    // ==========================================
    // UPDATE BLOOD REQUEST STATUS (Accept/Reject)
    // ==========================================
    
    const updateBloodRequestStatus = async (requestId, status) => {
        try {
            // Backend ko status update request bhejo
            const response = await fetch(`http://localhost:5000/api/blood/status/${requestId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });

            const data = await response.json();

            if (response.ok) {
                setMessageType('success');
                setMessage(`✅ Blood request ${status}!`);
                fetchBloodRequests(hospitalData.name); // Refresh list
            } else {
                setMessageType('error');
                setMessage(data.error || "❌ Update failed!");
            }
        } catch (error) {
            console.error(error);
            setMessageType('error');
            setMessage("❌ Server error!");
        }
        // 2 second baad message gayab ho jayega
        setTimeout(() => setMessage(''), 2000);
    };

    // ==========================================
    // DELETE BLOOD REQUEST
    // ==========================================
    
    const deleteBloodRequest = async (requestId) => {
        // Confirm karo ke delete karna hai
        if (!window.confirm("Are you sure you want to delete this blood request?")) return;

        try {
            // Backend ko delete request bhejo
            const response = await fetch(`http://localhost:5000/api/blood/delete/${requestId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                setMessageType('success');
                setMessage("✅ Blood request deleted!");
                fetchBloodRequests(hospitalData.name);
            } else {
                setMessageType('error');
                setMessage("❌ Delete failed!");
            }
        } catch (error) {
            console.error(error);
            setMessageType('error');
            setMessage("❌ Server error!");
        }
        // 2 second baad message gayab ho jayega
        setTimeout(() => setMessage(''), 2000);
    };

    // ==========================================
    // UPDATE ICU BEDS
    // ==========================================
    
    const updateICU = async (newValue) => {
        // Agar user cancel kare toh return
        if (newValue === null || newValue === "") return;
        
        const updatedValue = parseInt(newValue);
        
        // Agar invalid number hai toh error dikhao
        if (isNaN(updatedValue)) {
            setMessageType('error');
            setMessage("❌ Invalid number");
            setTimeout(() => setMessage(''), 2000);
            return;
        }

        try {
            // Backend ko update request bhejo
            const response = await fetch(`http://localhost:5000/api/hospitals/update/${hospitalData.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ icuAvailable: updatedValue })
            });

            if (response.ok) {
                // Local state update karo
                setHospitalData(prev => ({ ...prev, icuAvailable: updatedValue }));
                setMessageType('success');
                setMessage("✅ ICU beds updated!");
            } else {
                setMessageType('error');
                setMessage("❌ Update failed!");
            }
        } catch (error) {
            setMessageType('error');
            setMessage("❌ Server error!");
        }
        // 2 second baad message gayab ho jayega
        setTimeout(() => setMessage(''), 2000);
    };

    // ==========================================
    // UPDATE VENTILATORS
    // ==========================================
    
    const updateVentilators = async (newValue) => {
        // Agar user cancel kare toh return
        if (newValue === null || newValue === "") return;
        
        const updatedValue = parseInt(newValue);
        
        // Agar invalid number hai toh error dikhao
        if (isNaN(updatedValue)) {
            setMessageType('error');
            setMessage("❌ Invalid number");
            setTimeout(() => setMessage(''), 2000);
            return;
        }

        try {
            // Backend ko update request bhejo
            const response = await fetch(`http://localhost:5000/api/hospitals/update/${hospitalData.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ventAvailable: updatedValue })
            });

            if (response.ok) {
                // Local state update karo
                setHospitalData(prev => ({ ...prev, ventAvailable: updatedValue }));
                setMessageType('success');
                setMessage("✅ Ventilators updated!");
            } else {
                setMessageType('error');
                setMessage("❌ Update failed!");
            }
        } catch (error) {
            setMessageType('error');
            setMessage("❌ Server error!");
        }
        // 2 second baad message gayab ho jayega
        setTimeout(() => setMessage(''), 2000);
    };

    // ==========================================
    // UPDATE BLOOD STOCK
    // ==========================================
    
    const updateBlood = async (group, newUnits) => {
        // Agar user cancel kare toh return
        if (newUnits === null || newUnits === "") return;
        
        const updatedUnits = parseInt(newUnits);
        
        // Agar invalid number hai toh error dikhao
        if (isNaN(updatedUnits)) {
            setMessageType('error');
            setMessage("❌ Invalid units");
            setTimeout(() => setMessage(''), 2000);
            return;
        }

        // Blood object update karo
        const updatedBlood = { ...hospitalData.blood, [group]: updatedUnits };

        try {
            // Backend ko update request bhejo
            const response = await fetch(`http://localhost:5000/api/hospitals/update/${hospitalData.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ blood: updatedBlood })
            });

            if (response.ok) {
                // Local state update karo
                setHospitalData(prev => ({ ...prev, blood: updatedBlood }));
                setMessageType('success');
                setMessage(`✅ ${group} updated!`);
            } else {
                setMessageType('error');
                setMessage("❌ Update failed!");
            }
        } catch (error) {
            setMessageType('error');
            setMessage("❌ Server error!");
        }
        // 2 second baad message gayab ho jayega
        setTimeout(() => setMessage(''), 2000);
    };

    // ==========================================
    // INITIAL LOAD - Jab page pehli baar khule
    // ==========================================
    
    useEffect(() => {
        // Local storage se logged in user ki info lo
        const user = JSON.parse(localStorage.getItem('user'));
        console.log("👤 Logged in user:", user);

        // Agar user ka hospital name hai toh wahan se data fetch karo
        if (user && user.hospitalName) {
            fetchHospitalData(user.hospitalName);
        } else {
            fetchHospitalData("DHQ Hospital Mandi Bahauddin");
        }
    }, []);

    // ==========================================
    // SECOND USE EFFECT - Jab hospital data load ho jaye
    // ==========================================
    
    useEffect(() => {
        // Jab hospital data available ho jaye tab fetch karo
        if (hospitalData.name && hospitalData.name !== "Loading..." && hospitalData.id) {
            
            // Blood requests fetch karo
            fetchBloodRequests(hospitalData.name);
            
            // Notifications fetch karo
            fetchNotifications();
            
            // Alerts fetch karo (ab id available hai)
            fetchAlerts();
            
            // Har 5 seconds baad refresh karo
            const interval = setInterval(() => {
                fetchBloodRequests(hospitalData.name);
                fetchNotifications();
                fetchAlerts();
            }, 5000);
            
            // Cleanup function - jab component band ho toh interval band karo
            return () => clearInterval(interval);
        }
    }, [hospitalData.name, hospitalData.id]);

    // ==========================================
    // RENDER / UI - Jo screen par dikhega
    // ==========================================
    
    return (
        <div style={styles.container}>
            {/* Background decorative circles */}
            <div style={styles.ambientOrbR1}></div>
            <div style={styles.ambientOrbl1}></div>

            <div style={styles.wrapper}>
                
                {/* ==================== NAVBAR ==================== */}
                <div style={styles.navbar}>
                    <div style={styles.brandGroup}>
                        <span style={{ fontSize: '24px' }}>🏥</span>
                        <h2 style={styles.brandTitle}>CrisisConnect</h2>
                    </div>
                    
                    {/* Notification Bell and Logout */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        
                        {/* Notification Bell with Badge */}
                        <div 
                            style={{ position: 'relative', cursor: 'pointer' }}
                            onClick={() => setShowNotifications(!showNotifications)}
                        >
                            <span style={{ fontSize: '24px' }}>🔔</span>
                            {notifications.filter(n => !n.isRead).length > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-8px',
                                    background: '#ef4444',
                                    color: 'white',
                                    borderRadius: '50%',
                                    padding: '2px 6px',
                                    fontSize: '10px',
                                    fontWeight: 'bold'
                                }}>
                                    {notifications.filter(n => !n.isRead).length}
                                </span>
                            )}
                        </div>
                        
                        {/* Logout Button */}
                        <Link to="/" style={styles.link}>Logout</Link>
                    </div>
                </div>
                
                {/* Notification Dropdown */}
                {showNotifications && (
                    <div style={{
                        position: 'absolute',
                        top: '80px',
                        right: '30px',
                        background: 'white',
                        color: '#333',
                        width: '320px',
                        borderRadius: '12px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                        zIndex: 100,
                        maxHeight: '400px',
                        overflowY: 'auto'
                    }}>
                        <h4 style={{ padding: '10px', margin: 0, borderBottom: '1px solid #eee' }}>
                            Notifications
                        </h4>
                        {notifications.length === 0 ? (
                            <p style={{ padding: '10px', textAlign: 'center' }}>No notifications</p>
                        ) : (
                            notifications.map(n => (
                                <div 
                                    key={n._id} 
                                    onClick={() => markNotificationAsRead(n._id)} 
                                    style={{
                                        padding: '12px',
                                        borderBottom: '1px solid #eee',
                                        cursor: 'pointer',
                                        background: n.isRead ? 'white' : '#f0f8ff'
                                    }}
                                >
                                    <p style={{ margin: 0 }}>{n.message}</p>
                                    <small style={{ color: '#888' }}>
                                        {new Date(n.createdAt).toLocaleString()}
                                    </small>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* ==================== HEADER ==================== */}
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h1 style={styles.title}>Hospital Staff Dashboard</h1>
                    <p style={styles.subtitle}>{hospitalData.name}</p>
                </div>

                {/* Success/Error Message */}
                {message && (
                    <div style={messageType === 'success' ? styles.successMsg : styles.errorMsg}>
                        {message}
                    </div>
                )}

                {/* ==================== RESOURCE CARDS ==================== */}
                <div style={styles.cardsGrid}>
                    
                    {/* ICU Beds Card */}
                    <div style={styles.card}>
                        <h3 style={styles.cardHeading}>🛏️ ICU Beds</h3>
                        <p style={styles.cardSpecs}>
                            Total: <span style={{ fontWeight: '700' }}>{hospitalData.icuTotal}</span>
                            {" "} | Available: <span style={{ color: '#0284c7', fontWeight: '800' }}>
                            {hospitalData.icuAvailable}</span>
                        </p>
                        <button 
                            onClick={() => updateICU(prompt("Enter available ICU beds:", hospitalData.icuAvailable))} 
                            style={styles.btn}
                        >
                            Update ICU Beds
                        </button>
                    </div>

                    {/* Ventilators Card */}
                    <div style={styles.card}>
                        <h3 style={styles.cardHeading}>💨 Ventilators</h3>
                        <p style={styles.cardSpecs}>
                            Total: <span style={{ fontWeight: '700' }}>{hospitalData.ventTotal}</span>
                            {" "} | Available: <span style={{ color: '#0284c7', fontWeight: '800' }}>
                            {hospitalData.ventAvailable}</span>
                        </p>
                        <button 
                            onClick={() => updateVentilators(prompt("Enter available ventilators:", hospitalData.ventAvailable))} 
                            style={styles.btn}
                        >
                            Update Ventilators
                        </button>
                    </div>

                    {/* Blood Stock Card */}
                    <div style={styles.card}>
                        <h3 style={styles.cardHeading}>🩸 Blood Stock</h3>
                        <div style={styles.bloodListWrapper}>
                            {Object.keys(hospitalData.blood).length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '14px', fontStyle: 'italic', margin: '10px 0' }}>
                                    No blood data available
                                </p>
                            ) : (
                                Object.entries(hospitalData.blood).map(([group, units]) => (
                                    <div key={group} style={styles.bloodRow}>
                                        <span style={styles.bloodLabel}>
                                            {group}: <strong style={{ color: '#dc2626' }}>{units} units</strong>
                                        </span>
                                        <button 
                                            onClick={() => updateBlood(group, prompt(`Enter ${group} units:`, units))} 
                                            style={styles.smallBtn}
                                        >
                                            Update
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* ==================== INCOMING BLOOD REQUESTS ==================== */}
                <div style={styles.bloodRequestsSection}>
                    <h3 style={styles.sectionTitle}>🩸 Incoming Blood Requests ({bloodRequests.length})</h3>
                    
                    {bloodRequests.length === 0 ? (
                        <div style={{ ...styles.requestCard, textAlign: 'center', color: '#64748b', fontStyle: 'italic' }}>
                            No incoming blood requests
                        </div>
                    ) : (
                        <div style={styles.requestsGrid}>
                            {bloodRequests.map(req => (
                                <div key={req._id} style={styles.requestCard}>
                                    <p><strong>👤 From:</strong> {req.requestedByName || req.fromHospitalName || req.fromHospitalId || "Ambulance Attendant"}</p>
                                    <p><strong>🩸 Blood Group:</strong> {req.bloodGroup}</p>
                                    <p><strong>📦 Units:</strong> {req.units}</p>
                                    <p><strong>🏥 To Hospital:</strong> {req.toHospitalName || req.toHospitalId}</p>
                                    <p>
                                        <strong>📌 Status:</strong>
                                        <span style={{
                                            color: req.status === 'pending' ? '#f59e0b' : (req.status === 'accepted' ? '#10b981' : '#ef4444'),
                                            fontWeight: 'bold',
                                            textTransform: 'uppercase'
                                        }}> {req.status}</span>
                                    </p>
                                    <div style={styles.requestActions}>
                                        {req.status === 'pending' && (
                                            <>
                                                <button 
                                                    onClick={() => updateBloodRequestStatus(req._id, 'accepted')} 
                                                    style={styles.acceptBtn}
                                                >
                                                    ✅ Accept
                                                </button>
                                                <button 
                                                    onClick={() => updateBloodRequestStatus(req._id, 'rejected')} 
                                                    style={styles.rejectBtn}
                                                >
                                                    ❌ Reject
                                                </button>
                                            </>
                                        )}
                                        <button 
                                            onClick={() => deleteBloodRequest(req._id)} 
                                            style={styles.deleteBtn}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ==================== 🚨 SOS EMERGENCY ALERTS (WITH RESOLVE BUTTON) ==================== */}
                {alerts.length > 0 && (
                    <div style={styles.bloodRequestsSection}>
                        <h3 style={{ ...styles.sectionTitle, color: '#dc2626' }}>
                            🚨 Live Emergency Alerts ({alerts.length})
                        </h3>
                        <div style={styles.requestsGrid}>
                            {alerts.map(alert => (
                                <div key={alert._id} style={{ ...styles.requestCard, borderLeft: '4px solid #dc2626' }}>
                                    <div style={{ 
                                        display: 'flex', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'flex-start', 
                                        flexWrap: 'wrap', 
                                        gap: '10px' 
                                    }}>
                                        <div style={{ flex: 1 }}>
                                            <p><strong>🚨 SOS Emergency Alert!</strong></p>
                                            <p>{alert.message || "Emergency assistance required immediately"}</p>
                                            {alert.distance && (
                                                <p><strong>📏 Distance:</strong> {alert.distance} km from your hospital</p>
                                            )}
                                            <small style={{ color: '#64748b' }}>
                                                🕐 {new Date(alert.createdAt).toLocaleString()}
                                            </small>
                                        </div>
                                        
                                        {/* RESOLVE BUTTON - Alert khatam karne ke liye */}
                                        <button 
                                            onClick={() => resolveAlert(alert._id)} 
                                            style={styles.resolveBtn}
                                        >
                                            ✅ Resolve
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ==========================================
// STYLES - Sab kuch alag alag line mein
// ==========================================

const styles = {
    // Main container
    container: {
        minHeight: '100vh',
        width: '100%',
        boxSizing: 'border-box',
        position: 'relative',
        overflowX: 'hidden',
        background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 40%, #a7f3d0 100%)',
        fontFamily: '"Segoe UI", system-ui, -apple-system, sans-serif',
        padding: '30px 20px',
        color: '#0f3a5f'
    },
    
    // Background decorative circles
    ambientOrbR1: {
        position: 'absolute',
        width: '500px',
        height: '500px',
        top: '-100px',
        right: '-50px',
        background: 'radial-gradient(circle, rgba(56, 189, 248, 0.3) 0%, rgba(0,0,0,0) 70%)',
        pointerEvents: 'none'
    },
    ambientOrbl1: {
        position: 'absolute',
        width: '600px',
        height: '600px',
        bottom: '10%',
        left: '-150px',
        background: 'radial-gradient(circle, rgba(52, 211, 153, 0.25) 0%, rgba(0,0,0,0) 70%)',
        pointerEvents: 'none'
    },
    
    // Wrapper
    wrapper: {
        width: '100%',
        maxWidth: '1200px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 1
    },
    
    // Navbar styles
    navbar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '40px',
        background: 'rgba(255, 255, 255, 0.4)',
        backdropFilter: 'blur(20px)',
        padding: '16px 30px',
        borderRadius: '24px'
    },
    brandGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    brandTitle: {
        fontSize: '22px',
        fontWeight: '800',
        color: '#0f3a5f'
    },
    link: {
        color: '#0f3a5f',
        textDecoration: 'none',
        background: 'rgba(255, 255, 255, 0.5)',
        padding: '8px 18px',
        borderRadius: '12px'
    },
    
    // Message styles
    successMsg: {
        background: '#10b981',
        color: 'white',
        padding: '12px 20px',
        borderRadius: '16px',
        textAlign: 'center',
        marginBottom: '20px',
        fontWeight: '500'
    },
    errorMsg: {
        background: '#ef4444',
        color: 'white',
        padding: '12px 20px',
        borderRadius: '16px',
        textAlign: 'center',
        marginBottom: '20px',
        fontWeight: '500'
    },
    
    // Header styles
    title: {
        fontSize: '2.6rem',
        fontWeight: '800',
        color: '#0f3a5f',
        textAlign: 'center',
        marginBottom: '10px'
    },
    subtitle: {
        fontSize: '16px',
        color: '#0284c7',
        textAlign: 'center',
        marginBottom: '20px'
    },
    
    // Cards grid
    cardsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
    },
    card: {
        background: 'rgba(255, 255, 255, 0.45)',
        backdropFilter: 'blur(30px)',
        borderRadius: '28px',
        padding: '24px',
        border: '1px solid rgba(255, 255, 255, 0.6)'
    },
    cardHeading: {
        fontSize: '18px',
        fontWeight: '800',
        color: '#0f3a5f',
        marginBottom: '12px'
    },
    cardSpecs: {
        fontSize: '15px',
        fontWeight: '600',
        marginBottom: '20px'
    },
    
    // Blood stock styles
    bloodListWrapper: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginTop: '5px'
    },
    bloodRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(255, 255, 255, 0.3)',
        padding: '8px 14px',
        borderRadius: '14px'
    },
    bloodLabel: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#334155'
    },
    
    // Buttons
    btn: {
        width: '100%',
        background: 'rgba(255, 255, 255, 0.6)',
        color: '#0f3a5f',
        border: '1px solid rgba(15, 58, 95, 0.2)',
        padding: '12px 20px',
        borderRadius: '16px',
        cursor: 'pointer',
        fontWeight: '700',
        marginTop: '10px'
    },
    smallBtn: {
        background: '#0f3a5f',
        color: 'white',
        border: 'none',
        padding: '6px 14px',
        borderRadius: '10px',
        cursor: 'pointer'
    },
    
    // Blood requests section
    bloodRequestsSection: {
        marginTop: '40px'
    },
    sectionTitle: {
        fontSize: '1.5rem',
        marginBottom: '20px',
        color: '#0f3a5f'
    },
    requestsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '20px',
        marginBottom: '20px'
    },
    requestCard: {
        background: 'rgba(255,255,255,0.45)',
        backdropFilter: 'blur(30px)',
        borderRadius: '20px',
        padding: '18px',
        border: '1px solid rgba(255,255,255,0.6)'
    },
    requestActions: {
        display: 'flex',
        gap: '10px',
        marginTop: '12px',
        flexWrap: 'wrap'
    },
    acceptBtn: {
        background: '#10b981',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    rejectBtn: {
        background: '#ef4444',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    deleteBtn: {
        background: '#001b48',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    
    // Resolve Alert Button
    resolveBtn: {
        background: '#10b981',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 'bold',
        fontSize: '13px',
        whiteSpace: 'nowrap'
    }
};

export default HospitalDashboard;