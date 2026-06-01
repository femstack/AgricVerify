const express = require('express');
const Product = require('../models/Product');
const Verification = require('../models/Verification');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');
const { validate, verificationValidation } = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/verify
// @desc    Verify product authenticity
// @access  Public (with optional auth)
router.post('/', optionalAuth, validate(verificationValidation.verify), async (req, res) => {
  try {
    const { code, method, location, additionalData } = req.validatedData;

    // Search for product by QR code or unique code
    const product = await Product.findOne({
      $or: [
        { 'productCodes.qrCode': code },
        { 'productCodes.uniqueCode': code },
        { 'productCodes.batchNumber': code }
      ],
      isActive: true
    }).populate('supplierId', 'companyName contactPerson businessAddress rating');

    let verificationResult;
    let verifiedStatus;

    if (!product) {
      verifiedStatus = 'not_found';
      verificationResult = {
        status: 'not_found',
        message: 'Product code not found in our database',
        recommendation: 'This product may be counterfeit. Please report it if you suspect it is fake.',
        actions: ['report', 'contact_support']
      };
    } else {
      // Check product verification status
      switch (product.verification.status) {
        case 'genuine':
          verifiedStatus = 'genuine';
          verificationResult = {
            status: 'genuine',
            message: 'Product is verified as genuine',
            product: {
              name: product.name,
              manufacturer: product.manufacturer.name,
              supplier: product.supplierId.companyName,
              batchNumber: product.productCodes.batchNumber,
              manufacturingDate: product.dates.manufacturingDate,
              expiryDate: product.dates.expiryDate,
              price: product.pricing.price,
              currency: product.pricing.currency
            },
            supplier: {
              name: product.supplierId.companyName,
              contact: product.supplierId.contactPerson,
              rating: product.supplierId.rating.average,
              address: product.supplierId.businessAddress
            },
            actions: ['view_supplier', 'save_favorite']
          };
          break;
          
        case 'fake':
          verifiedStatus = 'fake';
          verificationResult = {
            status: 'fake',
            message: 'WARNING: This product has been identified as counterfeit',
            recommendation: 'Do not use this product. It may be harmful to your crops.',
            actions: ['report', 'find_genuine_alternative', 'contact_authorities']
          };
          break;
          
        case 'under_review':
          verifiedStatus = 'suspicious';
          verificationResult = {
            status: 'under_review',
            message: 'This product is currently under review',
            recommendation: 'Use with caution. Consider waiting for verification results.',
            actions: ['report_if_suspicious', 'check_later']
          };
          break;
          
        default:
          verifiedStatus = 'not_found';
          verificationResult = {
            status: 'unknown',
            message: 'Product status unknown',
            recommendation: 'Please contact support for more information.',
            actions: ['contact_support']
          };
      }

      // Update product analytics
      product.analytics.verificationCount += 1;
      await product.save();
    }

    // Create verification record
    const verification = new Verification({
      codeEntered: code,
      productId: product?._id,
      verificationMethod: method,
      verifiedStatus,
      farmerId: req.user?._id,
      location,
      deviceInfo: {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip,
        platform: req.get('X-Platform') || 'web'
      },
      additionalData,
      isAnonymous: !req.user
    });

    await verification.save();

    res.json({
      success: true,
      data: {
        verification: verificationResult,
        verificationId: verification._id,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Verification failed',
      error: error.message
    });
  }
});

// @route   GET /api/verify/history
// @desc    Get user's verification history
// @access  Private
router.get('/history', authenticate, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      startDate,
      endDate
    } = req.query;

    // Build query
    const query = { farmerId: req.user._id };
    
    if (status) query.verifiedStatus = status;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Execute query with pagination
    const verifications = await Verification.find(query)
      .populate('productId', 'name manufacturer pricing images')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Verification.countDocuments(query);

    res.json({
      success: true,
      data: {
        verifications,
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
      message: 'Failed to fetch verification history',
      error: error.message
    });
  }
});

// @route   GET /api/verify/stats
// @desc    Get verification statistics
// @access  Private (Admin)
router.get('/stats', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate, state } = req.query;

    // Build match query for aggregation
    const matchQuery = {};
    
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }
    
    if (state) {
      matchQuery['location.state'] = state;
    }

    // Aggregation pipeline for statistics
    const stats = await Verification.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalVerifications: { $sum: 1 },
          genuineCount: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'genuine'] }, 1, 0] }
          },
          fakeCount: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'fake'] }, 1, 0] }
          },
          notFoundCount: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'not_found'] }, 1, 0] }
          },
          suspiciousCount: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'suspicious'] }, 1, 0] }
          }
        }
      }
    ]);

    // Get verification trends by date
    const trends = await Verification.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            status: '$verifiedStatus'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    // Get top states by verification count
    const topStates = await Verification.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$location.state',
          count: { $sum: 1 },
          fakeCount: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'fake'] }, 1, 0] }
          }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalVerifications: 0,
          genuineCount: 0,
          fakeCount: 0,
          notFoundCount: 0,
          suspiciousCount: 0
        },
        trends,
        topStates
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch verification statistics',
      error: error.message
    });
  }
});

// @route   GET /api/verify/product/:code
// @desc    Get product info by code (for quick lookup)
// @access  Public
router.get('/product/:code', async (req, res) => {
  try {
    const { code } = req.params;

    const product = await Product.findOne({
      $or: [
        { 'productCodes.qrCode': code },
        { 'productCodes.uniqueCode': code },
        { 'productCodes.batchNumber': code }
      ],
      isActive: true
    }).populate('supplierId', 'companyName rating');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: {
        product: {
          name: product.name,
          manufacturer: product.manufacturer.name,
          supplier: product.supplierId.companyName,
          status: product.verification.status,
          category: product.category
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product info',
      error: error.message
    });
  }
});

module.exports = router;