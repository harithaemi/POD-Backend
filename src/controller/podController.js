
const Pod = require("../models/pod");
const cloudinary = require("../config/cloudinary");

exports.createPod = async (req, res) => {
    try {
        const { customerName, fromLocation, toLocation, deliveryDate } = req.body;

        if (!customerName || !fromLocation || !toLocation || !deliveryDate) {
            throw new Error("Please fill all required fields");
        }

        if (!req.file) {
            throw new Error("Invoice image is required");
        }

        const pod = new Pod({
            driverId: req.user._id,
            driverName: req.user.userName,
            customerName,
            fromLocation,
            toLocation,
            deliveryDate,
            invoiceImage: req.file.path,
            invoicePublicId: req.file.filename
        });

        await pod.save();

        res.status(201).send("POD submitted successfully");

    } catch (err) {
        res.status(400).send("Error creating POD: " + err.message);
    }
};


exports.getMyPods = async (req, res) => {
    try {
        const pods = await Pod.find({ driverId: req.user._id })
            .sort({ createdAt: -1 });

        res.send(pods);

    } catch (err) {
        res.status(400).send("Error fetching PODs: " + err.message);
    }
};


exports.getAllPods = async (req, res) => {
    try {
        const pods = await Pod.find()
            .populate("driverId", "userName emailId")
            .populate("verifiedBy", "userName")
            .sort({ createdAt: -1 });

        res.send(pods);

    } catch (err) {
        res.status(400).send("Error fetching PODs: " + err.message);
    }
};


exports.updatePod = async (req, res) => {
    try {
        const { customerName, fromLocation, toLocation, deliveryDate } = req.body;

        const pod = await Pod.findOne({
            _id: req.params.id,
            driverId: req.user._id
        });

        if (!pod) {
            throw new Error("POD not found");
        }

        if (pod.status !== "pending") {
            throw new Error("Only pending PODs can be edited");
        }

        if (customerName) pod.customerName = customerName;
        if (fromLocation) pod.fromLocation = fromLocation;
        if (toLocation) pod.toLocation = toLocation;
        if (deliveryDate) pod.deliveryDate = deliveryDate;

        if (req.file) {
            const oldImageId = pod.invoicePublicId;

            pod.invoiceImage = req.file.path;
            pod.invoicePublicId = req.file.filename;

            await cloudinary.uploader.destroy(oldImageId);
        }

        await pod.save();

        res.send("POD updated successfully");

    } catch (err) {
        res.status(400).send("Error updating POD: " + err.message);
    }
};


exports.deletePod = async (req, res) => {
    try {
        const pod = await Pod.findOne({
            _id: req.params.id,
            driverId: req.user._id
        });

        if (!pod) {
            throw new Error("POD not found");
        }

        if (pod.status !== "pending") {
            throw new Error("Only pending PODs can be deleted");
        }

        await cloudinary.uploader.destroy(pod.invoicePublicId);

        await Pod.findByIdAndDelete(req.params.id);

        res.send("POD deleted successfully");

    } catch (err) {
        res.status(400).send("Error deleting POD: " + err.message);
    }
};


exports.updatePodStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["verified", "rejected"].includes(status)) {
            throw new Error("Invalid POD status");
        }

        const pod = await Pod.findById(req.params.id);

        if (!pod) {
            throw new Error("POD not found");
        }

        if (pod.status !== "pending") {
            throw new Error("This POD has already been reviewed");
        }

        pod.status = status;
        pod.verifiedBy = req.user._id;

        await pod.save();

        res.send("POD status updated successfully");

    } catch (err) {
        res.status(400).send("Error updating POD status: " + err.message);
    }
};
