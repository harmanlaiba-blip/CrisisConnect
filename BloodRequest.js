const mongoose = require('mongoose');

const BloodRequestSchema = new mongoose.Schema({
    //  Sender hospital / ambulance identifier
    fromHospitalId: {
        type: String,
        default: "CrisisConnect_Ambulance"
    },
    
    // NEW: Sender / Requester Name (for display in hospital dashboard)
    fromHospitalName: {
        type: String,
        default: ""
    },
    
    // Receiver hospital MongoDB ID
    toHospitalId: {
        type: String,
        default: ""
    },
    
    // Receiver hospital NAME (for easy display and matching)
    toHospitalName: {
        type: String,
        required: true
    },
    
    //  User who requested (email)
    requestedBy: {
        type: String,
        required: true
    },
    
    //  NEW: User Name who requested (for display)
    requestedByName: {
        type: String,
        default: ""
    },
    
    //  Blood group (O+, A+, B+, AB+, etc.)
    bloodGroup: {
        type: String,
        required: true
    },
    
    //  Number of units
    units: {
        type: Number,
        required: true,
        min: 1,
        max: 20
    },
    
    //  Status: pending, accepted, rejected
    status: {
        type: String,
        default: 'pending',
        enum: ['pending', 'accepted', 'rejected']
    },
    
    // Timestamps
    createdAt: {
        type: Date,
        default: Date.now
    },
    
    requestedAt: {
        type: Date,
        default: Date.now
    },
    
    respondedAt: {
        type: Date
    }
});

module.exports = mongoose.model('BloodRequest', BloodRequestSchema);