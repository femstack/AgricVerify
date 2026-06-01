const mongoose = require('mongoose');

const verificationSchema = new mongoose.Schema({
  codeEntered: {
    type: String,
    required: [true, 'Code is required'],
    trim: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  verificationMethod: {
    type: String,
    enum: ['qr_scan', 'manual_entry', 'ussd', 'sms'],
    required: true
  },
  verifiedStatus: {
    type: String,
    enum: ['genuine', 'fake', 'not_found', 'suspicious'],
    required: true
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: '2dsphere'
    },
    state: String,
    lga: String,
    address: String
  },
  deviceInfo: {
    userAgent: String,
    ipAddress: String,
    platform: String // web, mobile, ussd, sms
  },
  additionalData: {
    supplierClaimed: String,
    purchaseDate: Date,
    purchasePrice: Number,
    suspiciousIndicators: [String]
  },
  followUpActions: [{
    action: String, // reported, contacted_supplier, purchased_again
    date: Date,
    notes: String
  }],
  isAnonymous: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for analytics and queries
verificationSchema.index({ verifiedStatus: 1 });
verificationSchema.index({ farmerId: 1 });
verificationSchema.index({ productId: 1 });
verificationSchema.index({ location: '2dsphere' });
verificationSchema.index({ createdAt: -1 });
verificationSchema.index({ verificationMethod: 1 });

module.exports = mongoose.model('Verification', verificationSchema);