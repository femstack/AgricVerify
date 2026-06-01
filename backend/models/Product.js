const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['seeds', 'fertilizers', 'pesticides', 'tools', 'equipment', 'animal-feed', 'irrigation']
  },
  subcategory: String,
  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
  manufacturer: {
    name: {
      type: String,
      required: [true, 'Manufacturer name is required']
    },
    country: String,
    website: String
  },
  productCodes: {
    qrCode: {
      type: String,
      unique: true,
      required: true
    },
    batchNumber: String,
    serialNumber: String,
    uniqueCode: {
      type: String,
      unique: true,
      required: true
    }
  },
  verification: {
    status: {
      type: String,
      enum: ['genuine', 'fake', 'under_review', 'not_found'],
      default: 'under_review'
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verificationDate: Date,
    verificationNotes: String
  },
  pricing: {
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    currency: {
      type: String,
      default: 'NGN'
    },
    unit: String // per kg, per liter, per piece, etc.
  },
  inventory: {
    stockCount: {
      type: Number,
      default: 0,
      min: [0, 'Stock count cannot be negative']
    },
    lowStockThreshold: {
      type: Number,
      default: 10
    },
    preOrderAvailable: {
      type: Boolean,
      default: false
    }
  },
  specifications: {
    weight: String,
    volume: String,
    activeIngredients: [String],
    applicationRate: String,
    storageInstructions: String,
    safetyInstructions: String
  },
  images: [{
    url: String,
    publicId: String, // Cloudinary public ID
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  documents: [{
    type: String, // certificate, manual, safety_sheet
    name: String,
    url: String,
    uploadDate: Date
  }],
  dates: {
    manufacturingDate: Date,
    expiryDate: Date,
    registrationDate: Date
  },
  regulatory: {
    nafdacNumber: String,
    sonCertification: String,
    importPermit: String,
    registrationStatus: {
      type: String,
      enum: ['registered', 'pending', 'expired', 'rejected'],
      default: 'pending'
    }
  },
  usage: {
    targetCrops: [String],
    applicationMethod: String,
    seasonality: [String], // dry, wet, all-season
    soilType: [String]
  },
  analytics: {
    viewCount: {
      type: Number,
      default: 0
    },
    verificationCount: {
      type: Number,
      default: 0
    },
    reportCount: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
productSchema.index({ 'productCodes.qrCode': 1 });
productSchema.index({ 'productCodes.uniqueCode': 1 });
productSchema.index({ category: 1 });
productSchema.index({ supplierId: 1 });
productSchema.index({ 'verification.status': 1 });
productSchema.index({ 'pricing.price': 1 });
productSchema.index({ 'usage.targetCrops': 1 });

// Virtual for supplier details
productSchema.virtual('supplier', {
  ref: 'Supplier',
  localField: 'supplierId',
  foreignField: '_id',
  justOne: true
});

// Ensure virtual fields are serialized
productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);