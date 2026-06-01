const express = require('express');
const Report = require('../models/Report');
const Product = require('../models/Product');
const { authenticate, authorize } = require('../middleware/auth');
const { validate, reportValidation } = require('../middleware/validation');
const { uploadImage, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// @route   POST /api/reports
// @desc    Submit counterfeit report
// @access  Private
router.post('/', 
  authenticate,
  uploadImage.array('evidence', 10),
  handleUploadError,
  validate(reportValidation.create),
  async (req, res) => {
    try {
      // Process uploaded evidence photos
      const photos = req.files ? req.files.map((file, index) => ({
        url: file.path,
        publicId: file.filename,
        caption: req.body.captions ? req.body.captions[index] : '',
        uploadDate: new Date()
      })) : [];

      const reportData = {
        ...req.validatedData,
        farmerId: req.user._id,
        evidence: { photos },
        deviceInfo: {
          userAgent: req.get('User-Agent'),
          ipAddress: req.ip,
          platform: req.get('X-Platform') || 'web'
        }
      };

      const report = new Report(reportData);
      await report.save();

      // Try to find and update related product if code was provided
      if (req.validatedData.productDetails.code) {
        const product = await Product.findOne({
          $or: [
            { 'productCodes.uniqueCode': req.validatedData.productDetails.code },
            { 'productCodes.batchNumber': req.validatedData.productDetails.code }
          ]
        });

        if (product) {
          product.analytics.reportCount += 1;
          await product.save();
        }
      }

      const populatedReport = await Report.findById(report._id)
        .populate('farmerId', 'name phone location');

      res.status(201).json({
        success: true,
        message: 'Report submitted successfully',
        data: { 
          report: populatedReport,
          reportId: report.reportId
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to submit report',
        error: error.message
      });
    }
  }
);

// @route   GET /api/reports
// @desc    Get reports (admin: all, user: own reports)
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      severity,
      state,
      startDate,
      endDate,
      search
    } = req.query;

    // Build query based on user role
    const query = {};
    
    if (req.user.role !== 'admin') {
      query.farmerId = req.user._id;
    }
    
    if (status) query['investigation.status'] = status;
    if (severity) query['incident.severity'] = severity;
    if (state) query['location.state'] = state;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { reportId: { $regex: search, $options: 'i' } },
        { 'productDetails.name': { $regex: search, $options: 'i' } },
        { 'supplierInfo.name': { $regex: search, $options: 'i' } }
      ];
    }

    // Execute query with pagination
    const reports = await Report.find(query)
      .populate('farmerId', 'name phone location')
      .populate('investigation.assignedTo', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(query);

    res.json({
      success: true,
      data: {
        reports,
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
      message: 'Failed to fetch reports',
      error: error.message
    });
  }
});

// @route   GET /api/reports/:id
// @desc    Get report by ID
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('farmerId', 'name phone location')
      .populate('investigation.assignedTo', 'name email')
      .populate('investigation.notes.author', 'name');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check access permissions
    if (req.user.role !== 'admin' && report.farmerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this report'
      });
    }

    // Update view count
    report.analytics.viewCount += 1;
    await report.save();

    res.json({
      success: true,
      data: { report }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch report',
      error: error.message
    });
  }
});

// @route   PUT /api/reports/:id/status
// @desc    Update report investigation status
// @access  Private (Admin)
router.put('/:id/status', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { status, priority, notes, resolution } = req.body;

    const updateData = {
      'investigation.status': status,
      'investigation.assignedTo': req.user._id
    };

    if (priority) updateData['investigation.priority'] = priority;
    if (resolution) updateData['investigation.resolution'] = resolution;

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('farmerId', 'name phone');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Add investigation note if provided
    if (notes) {
      report.investigation.notes.push({
        author: req.user._id,
        content: notes,
        timestamp: new Date(),
        isPublic: false
      });
      await report.save();
    }

    res.json({
      success: true,
      message: 'Report status updated successfully',
      data: { report }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update report status',
      error: error.message
    });
  }
});

// @route   POST /api/reports/:id/notes
// @desc    Add investigation note to report
// @access  Private (Admin)
router.post('/:id/notes', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { content, isPublic = false } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Note content is required'
      });
    }

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    report.investigation.notes.push({
      author: req.user._id,
      content: content.trim(),
      timestamp: new Date(),
      isPublic
    });

    await report.save();

    const updatedReport = await Report.findById(req.params.id)
      .populate('investigation.notes.author', 'name');

    res.json({
      success: true,
      message: 'Note added successfully',
      data: { report: updatedReport }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add note',
      error: error.message
    });
  }
});

// @route   GET /api/reports/analytics/hotspots
// @desc    Get counterfeit hotspots for mapping
// @access  Private (Admin)
router.get('/analytics/hotspots', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate, severity } = req.query;

    // Build match query
    const matchQuery = {};
    
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }
    
    if (severity) matchQuery['incident.severity'] = severity;

    // Aggregation for hotspots
    const hotspots = await Report.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            state: '$location.state',
            lga: '$location.lga',
            coordinates: '$location.coordinates'
          },
          count: { $sum: 1 },
          severityBreakdown: {
            $push: '$incident.severity'
          },
          recentReports: {
            $push: {
              reportId: '$reportId',
              productName: '$productDetails.name',
              date: '$createdAt'
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          location: '$_id',
          count: 1,
          severityBreakdown: 1,
          recentReports: { $slice: ['$recentReports', -5] }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: { hotspots }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hotspots data',
      error: error.message
    });
  }
});

module.exports = router;