const express = require('express');
const router = express.Router();

const BloodRequest = require('../models/BloodRequest');
const Notification = require('../models/Notification');


// 🩸 1. NEW BLOOD REQUEST (Create)
router.post('/request', async (req, res) => {

    try {

        console.log(" Blood request received:", req.body);

        const {
            fromHospitalId,
            fromHospitalName,
            toHospitalId,
            toHospitalName,
            bloodGroup,
            units,
            requestedBy,
            requestedByName
        } = req.body;

        if (!toHospitalId && !toHospitalName) {
            console.log(" Missing toHospitalId or toHospitalName");
            return res.status(400).send({
                error: "toHospitalId or toHospitalName is required"
            });
        }

        const request = new BloodRequest({
            fromHospitalId: fromHospitalId || "CrisisConnect_Ambulance",
            fromHospitalName: fromHospitalName || requestedByName || "Ambulance Attendant",
            toHospitalId: toHospitalId || "",
            toHospitalName: toHospitalName || "Unknown Hospital",
            bloodGroup,
            units,
            requestedBy: requestedBy || "unknown@user.com",
            requestedByName: requestedByName || fromHospitalName || "Ambulance Attendant",
            status: "pending",
            createdAt: new Date()
        });

        await request.save();

        console.log("Blood request saved:", request._id);

        return res.status(201).send({
            message: "Blood Request Sent Successfully",
            request
        });

    } catch (error) {
        console.error(" Error in /request:", error);
        return res.status(500).send({
            error: error.message
        });
    }
});


//  2. GET ALL REQUESTS
router.get('/all', async (req, res) => {

    try {
        const requests = await BloodRequest.find().sort({ createdAt: -1 });
        console.log(`Found ${requests.length} total blood requests`);
        return res.status(200).send({
            requests: requests || []
        });
    } catch (error) {
        console.error("Error in /all:", error);
        return res.status(500).send({
            error: error.message
        });
    }
});


//  3. GET REQUESTS BY HOSPITAL NAME
router.get('/hospital/byname/:hospitalName', async (req, res) => {

    try {
        const { hospitalName } = req.params;
        console.log(` Fetching requests for hospital NAME: ${hospitalName}`);

        const requests = await BloodRequest.find({
            toHospitalName: { $regex: hospitalName, $options: 'i' }
        }).sort({ createdAt: -1 });

        console.log(`Found ${requests.length} requests for ${hospitalName}`);

        return res.status(200).send({
            requests: requests || []
        });
    } catch (error) {
        console.error(" Error in /hospital/byname/:hospitalName:", error);
        return res.status(500).send({
            error: error.message
        });
    }
});


//  4. GET REQUESTS BY HOSPITAL ID
router.get('/hospital/:hospitalId', async (req, res) => {

    try {
        const { hospitalId } = req.params;
        console.log(` Fetching requests for hospital ID: ${hospitalId}`);

        const requests = await BloodRequest.find({
            toHospitalId: hospitalId
        }).sort({ createdAt: -1 });

        console.log(` Found ${requests.length} requests`);

        return res.status(200).send({
            requests: requests || []
        });
    } catch (error) {
        console.error("Error in /hospital/:hospitalId:", error);
        return res.status(500).send({
            error: error.message
        });
    }
});


//  5. GET USER REQUESTS
router.get('/myrequests/:email', async (req, res) => {

    try {
        const { email } = req.params;
        console.log(` Fetching requests for user: ${email}`);

        const requests = await BloodRequest.find({
            requestedBy: email
        }).sort({ createdAt: -1 });

        console.log(`Found ${requests.length} requests for user ${email}`);

        return res.status(200).send({
            requests: requests || []
        });
    } catch (error) {
        console.error(" Error in /myrequests/:email:", error);
        return res.status(500).send({
            error: error.message
        });
    }
});


// 6. GET USER BY EMAIL
router.get('/user/byemail/:email', async (req, res) => {

    try {
        const { email } = req.params;
        const User = require('../models/User');
        const user = await User.findOne({ email: email });
        
        if (!user) {
            return res.status(404).send({ error: "User not found" });
        }
        
        return res.status(200).send({
            name: user.name,
            email: user.email,
            role: user.role
        });
    } catch (error) {
        console.error("Error in /user/byemail/:email:", error);
        return res.status(500).send({
            error: error.message
        });
    }
});


// 7. UPDATE STATUS (Accept / Reject)
router.put('/status/:id', async (req, res) => {

    try {
        const { status } = req.body;
        console.log(`🔄 Updating request ${req.params.id} to status: ${status}`);

        if (!['pending', 'accepted', 'rejected'].includes(status)) {
            console.log(" Invalid status value");
            return res.status(400).send({
                error: "Invalid status state value"
            });
        }

        const request = await BloodRequest.findById(req.params.id);

        if (!request) {
            console.log(" Request not found");
            return res.status(404).send({
                error: "Blood request not found"
            });
        }

        const displayHospitalName = request.toHospitalName || request.toHospitalId || "Hospital";
        const requesterName = request.requestedByName || request.fromHospitalName || "Someone";

        request.status = status;
        request.respondedAt = new Date();
        await request.save();

        const notification = new Notification({
            userId: request.requestedBy,
            message: ` Your blood request for ${request.bloodGroup} (${request.units} units) has been ${status} by ${displayHospitalName}`,
            type: 'blood_request',
            status: status,
            requestId: request._id,
            createdAt: new Date(),
            isRead: false
        });
        await notification.save();

        console.log(` Notification saved for user: ${request.requestedBy}`);
        console.log(` Request ${request._id} updated to ${status}`);

        return res.status(200).send({
            message: `Status updated to ${status}`,
            request,
            requesterName: requesterName
        });

    } catch (error) {
        console.error("Error in /status/:id:", error);
        return res.status(500).send({
            error: error.message
        });
    }
});


//  8. DELETE BLOOD REQUEST (ALAG ROUTE - SAHI JAGAH)
router.delete('/delete/:id', async (req, res) => {
    try {
        const request = await BloodRequest.findByIdAndDelete(req.params.id);
        if (!request) {
            return res.status(404).send({ error: "Blood request not found" });
        }
        console.log(` Deleted blood request: ${req.params.id}`);
        return res.status(200).send({ message: "Blood request deleted successfully" });
    } catch (error) {
        console.error(" Error in /delete/:id:", error);
        return res.status(500).send({ error: error.message });
    }
});


module.exports = router;