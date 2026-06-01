const express = require('express');
const User = require('../models/User');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');
const Report = require('../models/Report');
const Verification = require('../models/Verification');
const Education = require('../models/Education');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/admin/overview
// @desc    Get admin dashboard overview
// @access  Private (Admin)
router.get('/overview', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Get counts
    const [
      totalUsers,
      totalSuppliers,
      totalProducts,
      totalReports,
      totalVerifications,
      totalEducationContent,
      newUsersCount,
      pendingReports,
      pendingSuppliers,
      recentVerifications
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Supplier.countDocuments({ isActive: true, 'verification.status': 'verified' }),
      Product.countDocuments({ isActive: true }),
      Report.countDocuments(),
      Verification.countDocuments(),
      Education.countDocuments({ 'publication.status': 'published' }),
      User.countDocuments({ createdAt: { $gte: startDate } }),
      Report.countDocuments({ 'investigation.status': 'pending' }),
      Supplier.countDocuments({ 'verification.status': 'pending' }),
      Verification.countDocuments({ createdAt: { $gte: startDate } })
    ]);

    // Get verification trends
    const verificationTrends = await Verification.aggregate([
      {
        $match: { createdAt: { $gte: startDate } }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
          },
          count: { $sum: 1 },
          genuine: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'genuine'] }, 1, 0] }
          },
          fake: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'fake'] }, 1, 0] }
          }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    // Get top performing content
    const topContent = await Education.find({ 'publication.status': 'published' })
      .sort({ 'engagement.views': -1 })
      .limit(5)
      .select('title language engagement.views engagement.rating');

    // Get recent activity
    const recentActivity = await Promise.all([
      User.find({ createdAt: { $gte: startDate } })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name role createdAt'),
      Report.find({ createdAt: { $gte: startDate } })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('reportId productDetails.name incident.severity createdAt')
        .populate('farmerId', 'name')
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalSuppliers,
          totalProducts,
          totalReports,
          totalVerifications,
          totalEducationContent,
          newUsersCount,
          pendingReports,
          pendingSuppliers,
          recentVerifications
        },
        trends: {
          verifications: verificationTrends
        },
        topContent,
        recentActivity: {
          newUsers: recentActivity[0],
          newReports: recentActivity[1]
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin overview',
      error: error.message
    });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get detailed analytics
// @access  Private (Admin)
router.get('/analytics', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate, state } = req.query;

    // Build date filter
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const matchQuery = {};
    if (Object.keys(dateFilter).length > 0) {
      matchQuery.createdAt = dateFilter;
    }

    // User analytics
    const userAnalytics = await User.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          states: { $addToSet: '$location.state' }
        }
      }
    ]);

    // Verification analytics by state
    const verificationByState = await Verification.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$location.state',
          total: { $sum: 1 },
          genuine: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'genuine'] }, 1, 0] }
          },
          fake: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'fake'] }, 1, 0] }
          },
          notFound: {
            $sum: { $cond: [{ $eq: ['$verifiedStatus', 'not_found'] }, 1, 0] }
          }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Product category analytics
    const productAnalytics = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          averagePrice: { $avg: '$pricing.price' },
          verificationCount: { $sum: '$analytics.verificationCount' },
          reportCount: { $sum: '$analytics.reportCount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Report analytics
    const reportAnalytics = await Report.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$incident.severity',
          count: { $sum: 1 },
          averageLoss: { $avg: '$incident.estimatedLoss' },
          states: { $addToSet: '$location.state' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        users: userAnalytics,
        verifications: verificationByState,
        products: productAnalytics,
        reports: reportAnalytics
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
});

// @route   GET /api/admin/pending-approvals
// @desc    Get items pending admin approval
// @access  Private (Admin)
router.get('/pending-approvals', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [pendingSuppliers, pendingProducts, pendingEducation] = await Promise.all([
      Supplier.find({ 'verification.status': 'pending' })
        .populate('userId', 'name email phone')
        .sort({ createdAt: -1 })
        .limit(10),
      
      Product.find({ 'verification.status': 'under_review' })
        .populate('supplierId', 'companyName')
        .sort({ createdAt: -1 })
        .limit(10),
      
      Education.find({ 'publication.status': 'review' })
        .populate('metadata.author', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    res.json({
      success: true,
      data: {
        suppliers: pendingSuppliers,
        products: pendingProducts,
        education: pendingEducation
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending approvals',
      error: error.message
    });
  }
});

// @route   GET /api/admin/system-health
// @desc    Get system health metrics
// @access  Private (Admin)
router.get('/system-health', authenticate, authorize('admin'), async (req, res) => {
  try {
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      activeUsers24h,
      verificationsLast24h,
      reportsLast24h,
      errorRate,
      avgResponseTime
    ] = await Promise.all([
      User.countDocuments({ lastLogin: { $gte: last24Hours } }),
      Verification.countDocuments({ createdAt: { $gte: last24Hours } }),
      Report.countDocuments({ createdAt: { $gte: last24Hours } }),
      // Simulate error rate calculation
      Promise.resolve(0.02), // 2% error rate
      // Simulate average response time
      Promise.resolve(250) // 250ms average
    ]);

    // Database health
    const dbStats = {
      collections: {
        users: await User.countDocuments(),
        suppliers: await Supplier.countDocuments(),
        products: await Product.countDocuments(),
        reports: await Report.countDocuments(),
        verifications: await Verification.countDocuments(),
        education: await Education.countDocuments()
      }
    };

    res.json({
      success: true,
      data: {
        metrics: {
          activeUsers24h,
          verificationsLast24h,
          reportsLast24h,
          errorRate,
          avgResponseTime
        },
        database: dbStats,
        status: 'healthy',
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch system health',
      error: error.message
    });
  }
});

module.exports = router;