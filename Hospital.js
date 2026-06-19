const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true, 
        unique: true 
    },
    address: { 
        type: String, 
        default: "" 
    },
    phone: { 
        type: String, 
        default: "" 
    },
    city: { 
        type: String, 
        default: "" 
    },
    
    //  1. Security Field (Hospital verification ke liye)
    secretToken: {
        type: String,
        required: true // Har hospital ka token hona laazmi hai
    },
    
    //  2. ICU Beds Fields 
    icuTotal: {
        type: Number,
        default: 0
    },
    icuAvailable: {
        type: Number,
        default: 0
    },

    // 3. Ventilators Fields
    ventTotal: {
        type: Number,
        default: 0
    },
    ventAvailable: {
        type: Number,
        default: 0
    },

    //  4. Blood Stock Field (Map/Object structure)
    blood: {
        type: Map,
        of: Number,
        default: {
            "O+": 0,
            "A+": 0,
            "B+": 0,
            "AB+": 0,
            "O-": 0,
            "A-": 0,
            "B-": 0,
            "AB-": 0
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { 
    // Isko true karne se 'updatedAt' ka field auto-manage hoga
    timestamps: true 
});

module.exports = mongoose.model('Hospital', hospitalSchema);