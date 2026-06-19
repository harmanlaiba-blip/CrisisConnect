// ==========================================
// NOTIFICATION MODEL - Database ka structure
// ==========================================
// Ye model notifications store karne ke liye hai
// Blood requests, SOS alerts, Broadcast messages sab yahan save honge

const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
    // User ID (hospital staff ka ID)
    userId: { 
        type: String, 
        required: true 
    },
    
    // User Email (notification kis email par bhejni hai)
    userEmail: { 
        type: String, 
        required: true 
    },
    
    // Notification ka message
    message: { 
        type: String, 
        required: true 
    },
    
    // Type: 'blood_request', 'sos', 'broadcast'
    type: { 
        type: String, 
        default: 'blood_request' 
    },
    
    // Status: 'pending', 'read', 'resolved'
    status: { 
        type: String, 
        default: 'pending' 
    },
    
    // Blood request ID (agar blood request se related hai toh)
    requestId: { 
        type: String 
    },
    
    // Kya user ne read kar liya?
    isRead: { 
        type: Boolean, 
        default: false 
    },
    
    // SOS alert ke liye distance
    distance: { 
        type: String 
    },
    
    // SOS alert ke liye location (latitude, longitude)
    location: { 
        type: Object 
    },
    
    // Kab create hui?
    createdAt: { 
        type: Date, 
        default: Date.now 
    },
    
    // Kab resolve hui (SOS alert ke liye)
    resolvedAt: { 
        type: Date 
    }
});

module.exports = mongoose.model('Notification', NotificationSchema);