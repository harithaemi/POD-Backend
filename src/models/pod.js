
const mongoose = require("mongoose");

const podSchema = new mongoose.Schema({

    driverName: {
        type: String,
        required: true,
        trim: true
    },

    customerName: {
        type: String,
        required: true,
        trim: true
    },

    fromLocation: {
        type: String,
        required: true,
        trim: true
    },

    toLocation: {
        type: String,
        required: true,
        trim: true
    },

    deliveryDate: {
        type: Date,
        required: true
    },

    deliveryTime: {
        type: Date,
        default: Date.now
    },

    invoiceImage: {
      type: String, 
      required: [true, 'Invoice image is required'],
    },
    invoicePublicId: {
      type: String, 
      required: true,
    },
driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
},

verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
},
   
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },

}, { timestamps: true });

const podModel = mongoose.model("POD", podSchema);

module.exports = podModel;
