const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    role: { type: String, default: 'user' },  // user, ambulance, hospital, admin
    hospitalName: { type: String, default: '' },  // hospital staff ke liye
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);