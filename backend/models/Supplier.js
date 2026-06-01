const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [200, 'Company name cannot exceed 200 characters']
  },
  contactPerson: {
    name: {
      type: String,
      required: [true, 'Contact person name is required']
    },
    phone: {
      type: String,
      required: [true, 'Contact phone is required']
    },
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      lowercase: true
    }
  },
  businessAddress: {
    street: String,
    city: String,
    state: {
      type: String,
      required: [true, 'State is required']
    },
    lga: String,
    postalCode: String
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
    }
  },
  businessDetails: {
    registrationNumber: String,
    taxId: String,
    businessLicense: String,
    establishedYear: Number,
    businessType: {
      type: String,
      enum: ['manufacturer', 'distributor', 'retailer', 'cooperative'],
      required: true
    }
  },
  categories: [{
    type: String,
    enum: ['seeds', 'fertilizers', 'pesticides', 'tools', 'equipment', 'animal-feed', 'irrigation']
  }],
  certifications: [{
    name: String,
    issuingBody: String,
    certificateUrl: String,
    issueDate: Date,
    expiryDate: Date,
    verified: {
      type: Boolean,
      default: false
    }
  }],
  products: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  verification: {
    status: {
      type: String,
      enum: ['pending', 'under_review', 'verified', 'rejected'],
      default: 'pending'
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verificationDate: Date,
    rejectionReason: String,
    documents: [{
      type: String,
      url: String,
      uploadDate: Date
    }]
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  operatingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for geospatial queries
supplierSchema.index({ location: '2dsphere' });
supplierSchema.index({ 'verification.status': 1 });
supplierSchema.index({ categories: 1 });
supplierSchema.index({ 'businessAddress.state': 1 });

module.exports = mongoose.model('Supplier', supplierSchema);