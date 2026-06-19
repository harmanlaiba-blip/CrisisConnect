import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // 🚀 useNavigate add kiya taake successfully register hone par auto login par chala jaye

function Register() {
    const navigate = useNavigate(); // 🎬 Redirect karne ke liye tool
    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState('user');
    const [hospitalToken, setHospitalToken] = useState(''); 
    const [RememberMe, setRememberMe] = useState(false);

    const registerUser = async () => {
        // Basic fields verification
        if (userName === "" || userEmail === "" || password === "" || phone === "") {
            alert("Please fill all fields!");
            return;
        }
        
        // Hospital staff ke liye passcode verification check
        if (role === 'hospital' && hospitalToken === "") {
            alert("Please enter your Hospital Secret Passcode!");
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: userName,
                    email: userEmail,
                    password: password,
                    phone: phone,
                    role: role,
                    hospitalToken: hospitalToken 
                })
            });

            const data = await response.json();
            
            if (response.ok) {
                alert("🎉 Registration Successful! Please Login.");
                navigate('/'); // ➡️ Kamyabi ke baad auto login page par bhejein
            } else {
                // 🎯 FIXED: Agar data.error mile to woh dikhao, warna data.message, warna generic error! (No more undefined!)
                alert(data.error || data.message || "Registration Failed. Please try again.");
            }
        } catch (error) {
            console.error("Registration error:", error);
            alert("❌ Server Offline! Please start your backend server.");
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.h1}>CrisisConnect</h1>
                <p style={styles.subtitle}>Create Your Account</p>

                <div style={styles.formGroup}>
                    <input type='text' placeholder='User Name' value={userName} onChange={(e) => setUserName(e.target.value)} style={styles.input} />
                    <input type='email' placeholder='Email' value={userEmail} onChange={(e) => setUserEmail(e.target.value)} style={styles.input} />
                    <input type='password' placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)} style={styles.input} />
                    <input type='tel' placeholder='Phone Number' value={phone} onChange={(e) => setPhone(e.target.value)} style={styles.input} />

                    {/* Role Selection */}
                    <select value={role} onChange={(e) => setRole(e.target.value)} style={styles.select}>
                        <option value="user">User</option>
                        <option value="ambulance">Ambulance Staff</option>
                        <option value="hospital">Hospital Staff</option>
                        <option value="admin">Admin</option>
                    </select>

                    {/* Secret Token Input for Hospital */}
                    {role === 'hospital' && (
                        <input 
                            type="password" 
                            placeholder="Enter Hospital Secret Passcode" 
                            value={hospitalToken} 
                            onChange={(e) => setHospitalToken(e.target.value)} 
                            style={styles.input} 
                            required
                        />
                    )}
                </div>

                <div style={styles.checkboxRow}>
                    <input type='checkbox' checked={RememberMe} onChange={(e) => setRememberMe(e.target.checked)} id="rememberMe" style={{cursor: 'pointer'}} />
                    <label htmlFor="rememberMe" style={styles.label}>Remember Me</label>
                </div>

                <button onClick={registerUser} style={styles.button}>REGISTER→</button>
                <p style={styles.signupText}>Already have an account? <Link to="/" style={styles.loginLink}>Login</Link></p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        backgroundImage: "url('https://i.pinimg.com/1200x/e7/04/92/e70492c4a30340d0431b7fa459343645.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        height: "100vh",
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    card: {
        textAlign: 'center',
        padding: '30px 25px',
        width: '380px', 
        borderRadius: '24px',
        backdropFilter: 'blur(15px)',
        WebkitBackdropFilter: 'blur(15px)',
        background: 'rgba(255, 255, 255, 0.2)',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
        boxSizing: 'border-box'
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px', 
        width: '100%'
    },
    h1: { color: '#001b48', marginBottom: '5px', marginTop: 0 },
    subtitle: { marginBottom: '20px', color: '#001b48', fontSize: '14px', fontWeight: '500' },
    input: { 
        marginBottom: '12px', 
        borderRadius: '15px', 
        padding: '12px 16px', 
        width: '100%', 
        border: 'none',
        outline: 'none',
        boxSizing: 'border-box',
        fontSize: '14px'
    },
    select: {
        marginBottom: '12px', 
        borderRadius: '15px', 
        padding: '12px 16px', 
        width: '100%', 
        border: 'none',
        outline: 'none',
        boxSizing: 'border-box',
        fontSize: '14px',
        background: 'white',
        cursor: 'pointer',
        appearance: 'none', 
        backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23001b48\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 16px center',
        backgroundSize: '16px'
    },
    checkboxRow: { 
        display: 'flex', 
        alignItems: 'center', 
        gap: '8px', 
        marginBottom: '20px',
        paddingLeft: '4px'
    },
    label: { color: '#fff', fontSize: '13px', cursor: 'pointer', userSelect: 'none' },
    button: { 
        width: '100%', 
        padding: '14px', 
        background: '#001b48', 
        color: 'white', 
        border: 'none', 
        borderRadius: '15px', 
        cursor: 'pointer',
        fontWeight: 'bold',
        fontSize: '14px',
        letterSpacing: '0.5px'
    },
    signupText: { marginTop: '20px', color: 'white', fontSize: '13px', marginBottom: 0 },
    loginLink: { color: '#001b48', fontWeight: 'bold', textDecoration: 'none' }
};

export default Register;