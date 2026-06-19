import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Pages Import
import Login from './pages/Login';
import Register from './pages/register'; 
import Dashboard from './pages/Dashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* 🏠 Main Route: Pehle Login Page khulega */}
                <Route path="/" element={<Login />} />
                
                {/* 📝 Registration Page Route */}
                <Route path="/register" element={<Register />} />
                
                {/* 🚑 General User / Ambulance Dashboard Route */}
                <Route path="/dashboard" element={<Dashboard />} />
                
                {/* 🏥 Hospital Staff Dashboard Route */}
                <Route path="/hospital-dashboard" element={<HospitalDashboard />} />
                
                {/* 👨‍💼 Admin Dashboard Route */}
                <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;