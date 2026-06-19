// ==========================================
// NOTIFICATION ROUTES - API endpoints
// ==========================================
// Ye routes notifications fetch karne, read mark karne ke liye hain

const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');

// ==========================================
// 1. Get notifications for a specific user by email
// ==========================================
// Example: GET /api/notifications/user/hospital@email.com
router.get('/user/:userEmail', async (req, res) => {
    try {
        const userEmail = req.params.userEmail;
        console.log("🔔 Fetching notifications for email:", userEmail);
        
        // Database se userEmail ke hisaab se sare notifications fetch karo
        const notifications = await Notification.find({ 
            userEmail: userEmail 
        }).sort({ createdAt: -1 }); // Latest pehle
        
        console.log(`✅ Found ${notifications.length} notifications`);
        res.json({ success: true, notifications });
        
    } catch (error) {
        console.error("Error fetching notifications:", error);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// 2. Get all notifications (Admin ke liye)
// ==========================================
router.get('/all', async (req, res) => {
    try {
        const notifications = await Notification.find({}).sort({ createdAt: -1 });
        res.json({ success: true, notifications });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// 3. Mark notification as read
// ==========================================
router.put('/read/:id', async (req, res) => {
    try {
        const notificationId = req.params.id;
        
        await Notification.findByIdAndUpdate(notificationId, { 
            isRead: true,
            status: 'read'
        });
        
        console.log("✅ Notification marked as read:", notificationId);
        res.json({ success: true, message: "Marked as read" });
        
    } catch (error) {
        console.error("Error marking as read:", error);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// 4. Delete old notifications (optional)
// ==========================================
router.delete('/old/:days', async (req, res) => {
    try {
        const days = parseInt(req.params.days);
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        
        const result = await Notification.deleteMany({
            createdAt: { $lt: cutoffDate },
            isRead: true
        });
        
        res.json({ success: true, deleted: result.deletedCount });
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;