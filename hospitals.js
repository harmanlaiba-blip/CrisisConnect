const express = require('express');
const router = express.Router();
const Hospital = require('../models/Hospital'); // Aapka mongoose model

// 1. GET ALL HOSPITALS (Dashboard ke liye)
router.get('/all', async (req, res) => {
    try {
        const hospitals = await Hospital.find({});
        // Direct response array bheinjen taake frontend structure directly sync ho sake
        res.status(200).json({ hospitals });
    } catch (error) {
        res.status(500).json({ message: "Server error fetching hospitals", error: error.message });
    }
});

// 2. GET HOSPITAL BY NAME (Staff Panel ke liye)
router.get('/byName/:name', async (req, res) => {
    try {
        // Strict matching se bachanay ke liye regex search use kiya hai
        const hospital = await Hospital.findOne({ name: { $regex: req.params.name, $options: 'i' } });
        if (!hospital) {
            return res.status(404).json({ message: "Hospital not found" });
        }
        res.status(200).json(hospital);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// 3. UPDATE HOSPITAL RESOURCES (Yeh main fix hai, jo refresh par data loss rokega)
router.put('/update/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // { new: true } lagane se database turant update ho kar naya data return karta hai
        const updatedHospital = await Hospital.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!updatedHospital) {
            return res.status(404).json({ message: "Hospital document not found in Database" });
        }

        console.log("Database Updated Successfully:", updatedHospital);
        res.status(200).json(updatedHospital);
    } catch (error) {
        console.error("Database Update Error:", error);
        res.status(500).json({ message: "Failed to update database records", error: error.message });
    }
});

module.exports = router;