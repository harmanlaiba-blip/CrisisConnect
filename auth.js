// CRISISCONNECT - AUTHENTICATION ROUTES
// Yeh file login aur registration ke liye hai.
// Isme hum users ko database mein save karte hain aur login check karte hain.
// Hospital staff ke liye secretToken verification bhi yahan hoti hai.


const express = require('express');
const router = express.Router();

// Database models import karo
const User = require('../models/User');           // User model (login/register ke liye)
const Hospital = require('../models/Hospital');   // Hospital model (token check karne ke liye)


// 1. REGISTER API - Naya user register karne ke liye

// Yeh API tab chalti hai jab koi naya user signup karta hai
// Frontend se data aata hai: name, email, password, phone, role, hospitalToken

router.post('/register', async (req, res) => {
    console.log("Registration request received:", req.body);

    try {
        // Frontend se data lo
        const { name, email, password, phone, role, hospitalToken } = req.body;
        
        // Ye variable hospital staff ke liye auto-detect hospital name store karega
        let detectedHospitalName = '';

        // 🚨 SECURITY CHECK: Agar user "hospital staff" hai
       
        if (role === 'hospital') {
            
            // Validation: Agar hospital staff ne token nahi dala
            if (!hospitalToken) {
                return res.status(400).json({ 
                    message: " Hospital Passcode is required! Please ask your hospital admin for the passcode." 
                });
            }

            // MAGIC: Token ke zariye database mein hospital dhundho
            const hospital = await Hospital.findOne({ secretToken: hospitalToken });
            
            // Agar token kisi hospital se match nahi hua
            if (!hospital) {
                return res.status(401).json({ 
                    message: " Invalid Hospital Passcode! Registration denied. Please check your passcode and try again." 
                });
            }

            // Token match ho gaya! Database se hospital ka asli naam le lo
            detectedHospitalName = hospital.name;
            console.log(` Hospital verified: ${detectedHospitalName}`);
        }

        
        // CHECK: Kya user pehle se exist karta hai?
      
        const existingUser = await User.findOne({ email: email });
        
        if (existingUser) {
            return res.status(400).json({ 
                message: " User already exists! Please login instead." 
            });
        }

       
        //  SAVE USER TO DATABASE
      
        const newUser = new User({
            name: name,
            email: email,
            password: password,     //  Production mein password hash karna chahiye
            phone: phone || '',
            role: role,
            // Agar hospital staff hai to auto-detected naam save hoga, warna empty string
            hospitalName: role === 'hospital' ? detectedHospitalName : ''
        });

        await newUser.save();
        
        console.log(` User registered successfully: ${email} (Role: ${role})`);
        
        // Status 201: Successfully account created
        res.status(201).json({ 
            message: " User registered successfully! You can now login.",
            user: {
                name: name,
                email: email,
                role: role,
                hospitalName: detectedHospitalName
            }
        });

    } catch (error) {
        console.error(" Registration Error:", error);
        res.status(500).json({ error: error.message });
    }
});


// 2. LOGIN API - User login karne ke liye

// Yeh API tab chalti hai jab user login karta hai
// Frontend se data aata hai: email, password

router.post('/login', async (req, res) => {
    console.log(" Login request received:", req.body);
    
    try {
        // Frontend se data lo
        const { email, password } = req.body;
        
        // Validation: Agar email ya password missing hai
        if (!email || !password) {
            return res.status(400).json({ 
                error: "Email and password are required!" 
            });
        }
        
 
        // 1. Email se user check karo
        
        const user = await User.findOne({ email: email });
        
        if (!user) {
            console.log(` Login failed: User not found - ${email}`);
            return res.status(404).json({ 
                error: "User not found! Please register first." 
            });
        }
        
       
        // 2. Password match karo
       
        if (user.password !== password) {
            console.log(`Login failed: Wrong password for ${email}`);
            return res.status(401).json({ 
                error: " Wrong password! Please try again." 
            });
        }
        
        
        // 3. Sab sahi hai to user data return karo
       
        console.log(` Login successful: ${email} (Role: ${user.role})`);
        
        // User data bhejo (password nahi bhejna chahiye lekin abhi simple rakha hai)
        res.status(200).json({ 
            message: "Login successful!",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                hospitalName: user.hospitalName || ''
            }
        });

    } catch (error) {
        console.error(" Login Error:", error);
        res.status(500).json({ error: error.message });
    }
});


// 3. GET USER BY ID - User ki info lene ke liye (optional)


router.get('/user/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await User.findById(userId).select('-password'); // Password exclude karo
        
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        
        res.json({ success: true, user });
        
    } catch (error) {
        console.error("Get user error:", error);
        res.status(500).json({ error: error.message });
    }
});


// 4. GET ALL USERS (Admin ke liye)


router.get('/users', async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json({ success: true, users });
    } catch (error) {
        console.error("Get users error:", error);
        res.status(500).json({ error: error.message });
    }
});


// 5. UPDATE USER PROFILE


router.put('/user/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const updates = req.body;
        
        // Password update allowed nahi hai is route se
        delete updates.password;
        
        const updatedUser = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password');
        
        if (!updatedUser) {
            return res.status(404).json({ error: "User not found" });
        }
        
        res.json({ success: true, user: updatedUser });
        
    } catch (error) {
        console.error("Update user error:", error);
        res.status(500).json({ error: error.message });
    }
});

// Export routes (taake server.js use kar sake)
module.exports = router;