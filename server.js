// ==========================================
// CRISISCONNECT BACKEND SERVER (COMPLETE FIXED)
// ==========================================
// Ye server frontend (React) se requests leta hai aur database se baat karta hai

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Google Maps Package (Optional)
const { Client } = require('@googlemaps/google-maps-services-js');
const googleMapsClient = new Client({});

const app = express();

// ==========================================
// MIDDLEWARES
// ==========================================

app.use(cors());
app.use(express.json());

// ==========================================
// DATABASE CONNECTION
// ==========================================

const dbURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/crisisconnect';

mongoose.connect(dbURI)
    .then(() => {
        console.log('✅ MongoDB connected successfully!');
        
        const db = mongoose.connection.db;
        db.listCollections({ name: 'notifications' }).next(async (err, collinfo) => {
            if (!collinfo) {
                await db.createCollection('notifications');
                console.log('✅ Notifications collection created!');
            }
        });
    })
    .catch(err => console.error('❌ MongoDB connection error:', err));

// ==========================================
// ROUTES IMPORT
// ==========================================

const authRoutes = require('./routes/auth');
const hospitalRoutes = require('./routes/hospitals');
const bloodRoutes = require('./routes/blood');
const notificationRoutes = require('./routes/notifications');

app.use('/api/auth', authRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/blood', bloodRoutes);
app.use('/api/notifications', notificationRoutes);

// ==========================================
// TRAFFIC API HELPER FUNCTIONS
// ==========================================

function getHospitalLocation(hospitalId) {
    const locations = {
        1: { lat: 32.5833, lng: 73.4833, name: "DHQ Hospital" },
        2: { lat: 32.5810, lng: 73.4850, name: "City Hospital" },
        3: { lat: 32.5860, lng: 73.4780, name: "Children's Hospital" },
        4: { lat: 32.5900, lng: 73.4700, name: "Maternity Hospital" },
        5: { lat: 32.5780, lng: 73.4900, name: "Allied Hospital" },
        6: { lat: 32.5950, lng: 73.4650, name: "Emergency Care Center" }
    };
    return locations[hospitalId] || { lat: 32.5833, lng: 73.4833, name: "Unknown" };
}

function getTrafficLevel(trafficDelayMinutes) {
    if (trafficDelayMinutes > 15) return "Heavy Traffic";
    else if (trafficDelayMinutes > 5) return "Moderate Traffic";
    else return "Clear Road";
}

function getFakeTrafficData(hospitalList) {
    const results = [];
    const currentHour = new Date().getHours();
    const isRushHour = (currentHour >= 8 && currentHour <= 10) || (currentHour >= 17 && currentHour <= 20);
    
    for (let i = 0; i < hospitalList.length; i++) {
        const hospital = hospitalList[i];
        let eta = 10 + hospital.id;
        let trafficLevel = "Clear Road";
        
        if (isRushHour && (hospital.id === 1 || hospital.id === 2)) {
            eta = eta + 25;
            trafficLevel = "Heavy Traffic";
        } else if (isRushHour && hospital.id === 3) {
            eta = eta + 15;
            trafficLevel = "Moderate Traffic";
        } else if (hospital.id === 4) {
            eta = eta - 5;
        }
        
        results.push({
            id: hospital.id,
            name: hospital.name,
            nameUr: hospital.nameUr,
            distanceKm: (2 + hospital.id * 0.5).toFixed(1),
            etaMinutes: Math.ceil(eta),
            normalEta: Math.ceil(eta - 5),
            trafficLevel: trafficLevel,
            trafficDelay: trafficLevel === "Heavy Traffic" ? 25 : (trafficLevel === "Moderate Traffic" ? 15 : 0),
            icu: hospital.icu,
            ventilators: hospital.ventilators,
            blood: hospital.blood
        });
    }
    
    results.sort((a, b) => a.etaMinutes - b.etaMinutes);
    return results;
}

// ==========================================
// TRAFFIC API ENDPOINT
// ==========================================

app.post('/api/nearby-hospitals', async (req, res) => {
    console.log("📍 Nearby hospital request received!");
    
    try {
        const userLat = req.body.lat || 32.5833;
        const userLng = req.body.lng || 73.4833;
        const hospitalList = req.body.hospitalList;
        
        if (!hospitalList || hospitalList.length === 0) {
            return res.json({ success: false, message: "No hospitals found", hospitals: [] });
        }
        
        const results = [];
        
        for (let i = 0; i < hospitalList.length; i++) {
            const hospital = hospitalList[i];
            const hospitalLocation = getHospitalLocation(hospital.id);
            
            try {
                const response = await googleMapsClient.distancematrix({
                    params: {
                        origins: [`${userLat},${userLng}`],
                        destinations: [`${hospitalLocation.lat},${hospitalLocation.lng}`],
                        key: process.env.GOOGLE_MAPS_API_KEY,
                        traffic_model: 'best_guess',
                        departure_time: Math.floor(Date.now() / 1000)
                    }
                });
                
                const element = response.data.rows[0].elements[0];
                const distanceKm = (element.distance.value / 1000).toFixed(1);
                const minutesWithTraffic = Math.ceil(element.duration_in_traffic.value / 60);
                const minutesNormal = Math.ceil(element.duration.value / 60);
                const trafficDelay = minutesWithTraffic - minutesNormal;
                const trafficLevel = getTrafficLevel(trafficDelay);
                
                results.push({
                    id: hospital.id,
                    name: hospital.name,
                    nameUr: hospital.nameUr,
                    distanceKm: distanceKm,
                    etaMinutes: minutesWithTraffic,
                    normalEta: minutesNormal,
                    trafficLevel: trafficLevel,
                    trafficDelay: trafficDelay,
                    icu: hospital.icu,
                    ventilators: hospital.ventilators,
                    blood: hospital.blood
                });
                
            } catch (error) {
                console.log(`⚠️ Using fake data for ${hospital.name}`);
                let eta = 12 + hospital.id;
                results.push({
                    id: hospital.id,
                    name: hospital.name,
                    nameUr: hospital.nameUr,
                    distanceKm: (2 + hospital.id * 0.5).toFixed(1),
                    etaMinutes: eta,
                    normalEta: eta - 5,
                    trafficLevel: "Moderate Traffic",
                    trafficDelay: 8,
                    icu: hospital.icu,
                    ventilators: hospital.ventilators,
                    blood: hospital.blood
                });
            }
        }
        
        results.sort((a, b) => a.etaMinutes - b.etaMinutes);
        res.json({ success: true, hospitals: results });
        
    } catch (error) {
        console.error("❌ Server Error:", error);
        const fakeData = getFakeTrafficData(req.body.hospitalList || []);
        res.json({ success: false, hospitals: fakeData, message: "Using simulated traffic data" });
    }
});

// ==========================================
// ADMIN ROUTES
// ==========================================

app.post('/api/auth/admin-login', (req, res) => {
    const { email, password } = req.body;
    console.log("🔐 Admin login attempt:", email);
    
    if (email === 'admin@crisisconnect.com' && password === 'admin123') {
        res.json({ success: true, user: { name: 'Admin', email: email, role: 'admin' } });
    } else {
        res.status(401).json({ error: 'Invalid admin credentials' });
    }
});

app.post('/api/hospitals/add', async (req, res) => {
    try {
        const newHospital = req.body;
        console.log("📥 Adding hospital:", newHospital.name);
        
        let prefix = newHospital.name.substring(0, 3).toUpperCase();
        if (prefix.length < 3) prefix = prefix + "HOS";
        const secretToken = prefix + (Math.floor(Math.random() * 900) + 100);
        
        let bloodData = {};
        if (Array.isArray(newHospital.blood)) {
            newHospital.blood.forEach(b => { bloodData[b.trim()] = 10; });
        } else {
            bloodData = { "O+": 10, "A+": 10, "B+": 10 };
        }
        
        const db = mongoose.connection.db;
        const hospitalDoc = {
            name: newHospital.name, nameUr: newHospital.nameUr || newHospital.name,
            type: newHospital.type || "General", phone: newHospital.phone || "000-0000000",
            icuTotal: parseInt(newHospital.icuTotal) || 10, icuAvailable: parseInt(newHospital.icuAvailable) || 5,
            ventTotal: parseInt(newHospital.ventTotal) || 5, ventAvailable: parseInt(newHospital.ventAvailable) || 2,
            blood: bloodData, departments: newHospital.departments || ["Emergency"],
            address: newHospital.address || "Unknown", city: newHospital.city || "Mandi Bahauddin",
            secretToken: secretToken, createdAt: new Date(), updatedAt: new Date()
        };
        
        const result = await db.collection('hospitals').insertOne(hospitalDoc);
        console.log(`✅ Hospital added: ${newHospital.name}, Token: ${secretToken}`);
        res.json({ success: true, message: 'Hospital added successfully', secretToken: secretToken });
        
    } catch (error) {
        console.error("Add hospital error:", error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/hospitals/delete/:id', async (req, res) => {
    try {
        const db = mongoose.connection.db;
        const result = await db.collection('hospitals').deleteOne({ _id: new mongoose.Types.ObjectId(req.params.id) });
        if (result.deletedCount === 1) {
            res.json({ success: true, message: 'Hospital deleted' });
        } else {
            res.status(404).json({ error: 'Hospital not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/admin/users', async (req, res) => {
    try {
        const users = await mongoose.connection.db.collection('users').find({}).toArray();
        res.json({ success: true, users });
    } catch (error) {
        res.json({ success: true, users: [] });
    }
});

app.get('/api/admin/stats', async (req, res) => {
    try {
        const db = mongoose.connection.db;
        res.json({ success: true, stats: {
            hospitals: await db.collection('hospitals').countDocuments() || 6,
            bloodRequests: await db.collection('bloodrequests').countDocuments() || 24,
            users: await db.collection('users').countDocuments() || 5
        }});
    } catch (error) {
        res.json({ success: true, stats: { hospitals: 6, bloodRequests: 24, users: 5 } });
    }
});

// ==========================================
// SOS EMERGENCY ALERT
// ==========================================

app.post('/api/hospitals/emergency-alert', async (req, res) => {
    const { hospitalId, hospitalName, condition, distance, message } = req.body;
    console.log(`🚨 SOS ALERT to: ${hospitalName}, Distance: ${distance} km`);
    
    try {
        const db = mongoose.connection.db;
        const notification = {
            userId: hospitalId,
            userEmail: `hospital_${hospitalId}@crisisconnect.com`,
            message: `🚨 SOS EMERGENCY! ${condition} emergency. Distance: ${distance || 'unknown'} km.`,
            isRead: false, createdAt: new Date(), type: 'sos'
        };
        await db.collection('notifications').insertOne(notification);
        console.log(`✅ SOS saved for hospital: ${hospitalName}`);
        res.json({ success: true, message: "SOS alert sent" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/alerts/hospital/:hospitalId', async (req, res) => {
    try {
        const db = mongoose.connection.db;
        const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
        const alerts = await db.collection('notifications').find({ 
            userId: req.params.hospitalId, type: 'sos', createdAt: { $gte: thirtyMinutesAgo }
        }).sort({ createdAt: -1 }).toArray();
        res.json({ success: true, alerts });
    } catch (error) {
        res.json({ success: true, alerts: [] });
    }
});

// ==========================================
// BROADCAST ALERT (FIXED - Working)
// ==========================================

app.post('/api/hospitals/broadcast', async (req, res) => {
    const { type, id, message } = req.body;
    console.log(`📢 BROADCAST to: ${type === 'all' ? 'ALL HOSPITALS' : `Hospital ID: ${id}`}`);
    
    try {
        const db = mongoose.connection.db;
        let targetHospitals = [];
        
        if (type === 'all') {
            targetHospitals = await db.collection('hospitals').find({}).toArray();
        } else {
            const hospital = await db.collection('hospitals').findOne({ _id: new mongoose.Types.ObjectId(id) });
            if (hospital) targetHospitals = [hospital];
        }
        
        const usersCollection = db.collection('users');
        
        for (const hospital of targetHospitals) {
            // Find hospital staff by hospital name
            const staffUsers = await usersCollection.find({ 
                role: 'hospital', 
                hospitalName: hospital.name 
            }).toArray();
            
            if (staffUsers.length === 0) {
                // No staff found, create fallback notification
                await db.collection('notifications').insertOne({
                    userId: hospital._id.toString(),
                    userEmail: `hospital_${hospital._id}@crisisconnect.com`,
                    message: `📢 EMERGENCY BROADCAST: ${message}`,
                    isRead: false, createdAt: new Date(), type: 'broadcast'
                });
                console.log(`✅ Broadcast saved for hospital: ${hospital.name} (fallback)`);
            } else {
                // Create notification for each staff member
                for (const staff of staffUsers) {
                    await db.collection('notifications').insertOne({
                        userId: staff._id.toString(),
                        userEmail: staff.email,
                        message: `📢 EMERGENCY BROADCAST: ${message}`,
                        isRead: false, createdAt: new Date(), type: 'broadcast'
                    });
                    console.log(`✅ Broadcast saved for staff: ${staff.email}`);
                }
            }
        }
        
        res.json({ success: true, message: `Alert sent to ${targetHospitals.length} hospital(s)` });
    } catch (error) {
        console.error("Broadcast error:", error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/alerts/active', async (req, res) => {
    try {
        const db = mongoose.connection.db;
        const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
        const alerts = await db.collection('notifications').find({ 
            type: 'sos', createdAt: { $gte: thirtyMinutesAgo }
        }).sort({ createdAt: -1 }).toArray();
        
        const formatted = alerts.map((a, i) => ({
            id: i + 1, location: a.message?.substring(0, 50) || "Unknown",
            time: new Date(a.createdAt).toLocaleTimeString(), status: 'active'
        }));
        res.json({ success: true, alerts: formatted });
    } catch (error) {
        res.json({ success: true, alerts: [] });
    }
});

app.put('/api/alerts/resolve/:alertId', async (req, res) => {
    try {
        await mongoose.connection.db.collection('notifications').updateOne(
            { _id: new mongoose.Types.ObjectId(req.params.alertId) },
            { $set: { isRead: true, resolvedAt: new Date() } }
        );
        res.json({ success: true, message: "Alert resolved" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// AUTO-EXPIRE OLD ALERTS
// ==========================================

const deleteExpiredAlerts = async () => {
    try {
        const db = mongoose.connection.db;
        if (!db) return;
        const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
        const result = await db.collection('notifications').deleteMany({
            type: 'sos', createdAt: { $lt: thirtyMinutesAgo }
        });
        if (result.deletedCount > 0) console.log(`✅ Auto-expired ${result.deletedCount} old alerts`);
    } catch(e) { console.log("Auto-expire error:", e); }
};

setInterval(deleteExpiredAlerts, 10 * 60 * 1000);
setTimeout(deleteExpiredAlerts, 5000);

// ==========================================
// TEST ROUTE & SERVER START
// ==========================================

app.get('/', (req, res) => {
    res.send('🚀 CrisisConnect API is running smoothly!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`👨‍💼 Admin Login: admin@crisisconnect.com / admin123`);
    console.log(`✅ SOS Alerts & Broadcast system ready!`);
});