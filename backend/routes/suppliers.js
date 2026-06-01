const express = require('express');
const Supplier = require('../models/Supplier');
const User = require('../models/User');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { uploadImage, uploadDocument, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// @route   POST /api/suppliers
// @desc    Create new supplier profile
// @access  Private (Supplier/Admin)
router.post('/', authenticate, authorize('supplier', 'admin'), async (req, res) => {
  try {
    const supplierData = {
      ...req.body,
      userId: req.user._id
    };

    const supplier = new Supplier(supplierData);
    await supplier.save();

    // Update user role if not already supplier
    if (req.user.role !== 'supplier') {
      await User.findByIdAndUpdate(req.user._id, { role: 'supplier' });
    }

    res.status(201).json({
      success: true,
      message: 'Supplier profile created successfully',
      data: { supplier }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create supplier profile',
      error: error.message
    });
  }
});

// @route   GET /api/suppliers
// @desc    Get all verified suppliers with filters
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      state,
      lga,
      category,
      verified = 'true',
      lat,
      lng,
      radius = 50, // km
      search
    } = req.query;

    // Build query
    const query = { isActive: true };
    
    if (verified === 'true') {
      query['verification.status'] = 'verified';
    }
    
    if (state) query['businessAddress.state'] = state;
    if (lga) query['businessAddress.lga'] = lga;
    if (category) query.categories = category;
    
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { 'contactPerson.name': { $regex: search, $options: 'i' } },
        { categories: { $regex: search, $options: 'i' } }
      ];
    }

    // Geospatial query for nearby suppliers
    if (lat && lng) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      };
    }

    // Execute query with pagination
    const suppliers = await Supplier.find(query)
      .populate('userId', 'name email phone')
      .populate('products', 'name category pricing.price')
      .sort({ 'rating.average': -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Supplier.countDocuments(query);

    res.json({
      success: true,
      data: {
        suppliers,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch suppliers',
      error: error.message
    });
  }
});

// @route   GET /api/suppliers/:id
// @desc    Get supplier by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('products', 'name category pricing verification.status images');

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    res.json({
      success: true,
      data: { supplier }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch supplier',
      error: error.message
    });
  }
});

// @route   PUT /api/suppliers/:id
// @desc    Update supplier profile
// @access  Private (Supplier owner/Admin)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    // Check ownership or admin role
    if (supplier.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this supplier'
      });
    }

    const updatedSupplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('userId', 'name email phone');

    res.json({
      success: true,
      message: 'Supplier updated successfully',
      data: { supplier: updatedSupplier }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update supplier',
      error: error.message
    });
  }
});

// @route   PUT /api/suppliers/:id/verify
// @desc    Verify supplier (admin only)
// @access  Private (Admin)
router.put('/:id/verify', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      {
        'verification.status': status,
        'verification.verifiedBy': req.user._id,
        'verification.verificationDate': new Date(),
        ...(rejectionReason && { 'verification.rejectionReason': rejectionReason })
      },
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    res.json({
      success: true,
      message: `Supplier ${status} successfully`,
      data: { supplier }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to verify supplier',
      error: error.message
    });
  }
});

// @route   POST /api/suppliers/:id/certifications
// @desc    Upload supplier certifications
// @access  Private (Supplier owner/Admin)
router.post('/:id/certifications', 
  authenticate,
  uploadDocument.array('certificates', 5),
  handleUploadError,
  async (req, res) => {
    try {
      const supplier = await Supplier.findById(req.params.id);

      if (!supplier) {
        return res.status(404).json({
          success: false,
          message: 'Supplier not found'
        });
      }

      // Check ownership or admin role
      if (supplier.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to upload certifications'
        });
      }

      // Process uploaded files
      const certifications = req.files.map((file, index) => ({
        name: req.body.names ? req.body.names[index] : file.originalname,
        issuingBody: req.body.issuingBodies ? req.body.issuingBodies[index] : '',
        certificateUrl: file.path,
        issueDate: req.body.issueDates ? new Date(req.body.issueDates[index]) : new Date(),
        expiryDate: req.body.expiryDates ? new Date(req.body.expiryDates[index]) : null,
        verified: false
      }));

      supplier.certifications.push(...certifications);
      await supplier.save();

      res.json({
        success: true,
        message: 'Certifications uploaded successfully',
        data: { certifications }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to upload certifications',
        error: error.message
      });
    }
  }
);

// @route   GET /api/suppliers/nearby
// @desc    Get nearby suppliers based on location
// @access  Public
router.get('/nearby/:lat/:lng', optionalAuth, async (req, res) => {
  try {
    const { lat, lng } = req.params;
    const { radius = 50, category, limit = 10 } = req.query;

    const query = {
      isActive: true,
      'verification.status': 'verified',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      }
    };

    if (category) {
      query.categories = category;
    }

    const suppliers = await Supplier.find(query)
      .populate('userId', 'name phone')
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { suppliers }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby suppliers',
      error: error.message
    });
  }
});

module.exports = router;