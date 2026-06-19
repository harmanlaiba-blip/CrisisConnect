import React, { useState } from 'react';
import { Link } from 'react-router-dom';

function Login() {
    const [userEmail, setUserEmail] = useState('');
    const [password, setPassword] = useState('');
    const [RememberMe, setRememberMe] = useState(false);

    // Sync user data & handle login
    const loginUser = async () => {
        if (userEmail === "" || password === "") {
            alert("Please fill all fields!");
            return;
        }

        try {
            // Send login request to backend server
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: userEmail,
                    password: password,
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert("Access Granted!");

                // 👑 MASTER FIX: User ka poora data (role, name, hospitalName) localStorage mein save karein
                localStorage.setItem('user', JSON.stringify(data.user));

                // Roles ke mutabik correct dashboard par redirect karein
                const userRole = data.user.role;
                if (userRole === 'ambulance') {
                    window.location.href = '/dashboard';
                } else if (userRole === 'hospital') {
                    window.location.href = '/hospital-dashboard'; // ✅ Yeh ab dynamic data read karega
                } else if (userRole === 'admin') {
                    window.location.href = '/admin';
                } else {
                    window.location.href = '/dashboard';
                }
            } else {
                // Backend se jo error message aayega (e.g., "Wrong password" ya "User Not Found")
                alert(data.error || data.message);
            }

        } catch (error) {
            console.error("Login Client Error:", error);
            alert("Server Error 404");
        }
    };

    return (
        // Page Container
        <div style={styles.container}>
            {/* Login Card */}
            <div style={styles.card}>
                <header>
                    <h1 style={styles.h1}>CrisisConnect</h1>
                    <p style={styles.subtitle}>Emergency Hospital Access Portal</p>
                </header>

                {/* Email Input */}
                <input 
                    type='email'
                    placeholder='User Email'
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    style={styles.input}
                />

                {/* Password Input */}
                <input 
                    type='password'
                    placeholder='Password'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={styles.input}
                />

                {/* Remember Me Row */}
                <div style={styles.checkboxRow}>
                    <input 
                        type='checkbox'
                        id="rememberMe"
                        checked={RememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        style={{ cursor: 'pointer' }}
                    />
                    <label htmlFor="rememberMe" style={styles.label}>Remember Me</label>
                </div>

                {/* Login Button */}
                <button onClick={loginUser} style={styles.button}>
                    LOGIN→
                </button>

                {/* Sign Up Link */}
                <p style={styles.signupText}>
                    Don't have an Account? 
                    <Link to="/register" style={styles.signupLink}> Sign Up</Link>
                </p>
            </div>
        </div>
    );
}

// Clean and organized styling
const styles = {
    container: {
        backgroundImage: "url('https://i.pinimg.com/1200x/e7/04/92/e70492c4a30340d0431b7fa459343645.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        height: "100vh",
        justifyContent: "center",
        alignItems: 'center',
        display: 'flex',
    },
    card: {
        textAlign: 'center',
        padding: '40px 30px',
        width: '360px',
        borderRadius: '24px',
        backdropFilter: 'blur(15px)',
        WebkitBackdropFilter: 'blur(15px)',
        background: 'rgba(255, 255, 255, 0.2)',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
        boxSizing: 'border-box'
    },
    h1: {
        color: '#001b48',
        marginTop: 0,
        marginBottom: '5px',
        fontSize: '28px',
        fontWeight: 'bold'
    },
    subtitle: {
        marginBottom: "25px",
        color: "#001b48",
        fontSize: '13px',
        marginTop: 0,
        fontWeight: '500'
    },
    label: {
        color: '#fff',
        fontSize: '13px',
        cursor: 'pointer',
        userSelect: 'none'
    },
    checkboxRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',  
        marginTop: '5px',      
        marginBottom: '20px',
        gap: '8px',
        paddingLeft: '2px'
    },
    input: {
        marginBottom: "12px",
        borderRadius: "15px",
        padding: "12px 16px",
        width: "100%",
        border: "none",
        outline: 'none',
        boxSizing: 'border-box',
        fontSize: '14px'
    },
    button: {
        width: "100%",
        color: "white",
        fontSize: '14px',
        fontWeight: 'bold',
        padding: "14px",
        cursor: "pointer",
        borderRadius: "15px",
        background: "#001b48",
        border: 'none',
        letterSpacing: '0.5px'
    },
    signupText: {
        marginTop: '20px',
        color: 'white',
        fontSize: '13px',
        marginBottom: 0
    },
    signupLink: {
        color: '#001b48',
        cursor: 'pointer',
        fontWeight: 'bold',
        textDecoration: 'none'
    },
};

export default Login;