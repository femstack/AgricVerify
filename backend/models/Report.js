const mongoose = require('mongoose');
const { v4: uuidv4 } = require("uuid");

const reportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    unique: true,
    required: true,
    default: uuidv4, 
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  productDetails: {
    name: {
      type: String,
      required: [true, 'Product name is required']
    },
    code: String,
    category: String,
    suspectedManufacturer: String,
    purchasePrice: Number,
    purchaseDate: Date
  },
  supplierInfo: {
    name: String,
    location: String,
    contactInfo: String,
    businessType: String
  },
  incident: {
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true
    },
    damageType: {
      type: String,
      enum: ['crop_damage', 'financial_loss', 'health_concern', 'poor_quality', 'packaging_issues']
    },
    estimatedLoss: Number // in NGN
  },
  evidence: {
    photos: [{
      url: String,
      publicId: String, // Cloudinary public ID
      caption: String,
      uploadDate: Date
    }],
    documents: [{
      type: String, // receipt, certificate, test_result
      url: String,
      name: String,
      uploadDate: Date
    }]
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere'
    },
    state: {
      type: String,
      required: true
    },
    lga: String,
    address: String,
    landmark: String
  },
  investigation: {
    status: {
      type: String,
      enum: ['pending', 'under_review', 'investigating', 'resolved', 'dismissed'],
      default: 'pending'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    },
    notes: [{
      author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      content: String,
      timestamp: {
        type: Date,
        default: Date.now
      },
      isPublic: {
        type: Boolean,
        default: false
      }
    }],
    resolution: {
      outcome: String, // confirmed_fake, false_alarm, insufficient_evidence
      action_taken: String,
      compensation: Number,
      resolved_date: Date
    }
  },
  communication: {
    farmerNotified: {
      type: Boolean,
      default: false
    },
    supplierContacted: {
      type: Boolean,
      default: false
    },
    publicAlert: {
      type: Boolean,
      default: false
    },
    lastContactDate: Date
  },
  analytics: {
    viewCount: {
      type: Number,
      default: 0
    },
    similarReports: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report'
    }]
  },
  isAnonymous: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Generate unique report ID before saving
reportSchema.pre('save', function(next) {
  if (!this.reportId) {
    this.reportId = 'RF' + Date.now().toString().slice(-6) + Math.random().toString(36).substr(2, 3).toUpperCase();
  }
  next();
});

// Indexes for efficient queries
reportSchema.index({ location: '2dsphere' });
reportSchema.index({ 'investigation.status': 1 });
reportSchema.index({ 'incident.severity': 1 });
reportSchema.index({ farmerId: 1 });
reportSchema.index({ createdAt: -1 });
reportSchema.index({ reportId: 1 });

module.exports = mongoose.model('Report', reportSchema);