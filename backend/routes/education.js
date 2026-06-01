const express = require('express');
const Education = require('../models/Education');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { validate, educationValidation } = require('../middleware/validation');
const { uploadMedia, uploadImage, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// @route   POST /api/education
// @desc    Create educational content
// @access  Private (Admin)
router.post('/', 
  authenticate, 
  authorize('admin'),
  uploadMedia.single('media'),
  uploadImage.single('thumbnail'),
  handleUploadError,
  validate(educationValidation.create),
  async (req, res) => {
    try {
      const contentData = {
        ...req.validatedData,
        metadata: {
          ...req.validatedData.metadata,
          author: req.user._id
        }
      };

      // Add media file info if uploaded
      if (req.files?.media) {
        contentData.media = {
          fileUrl: req.files.media[0].path,
          format: req.files.media[0].mimetype,
          fileSize: req.files.media[0].size,
          duration: req.body.duration
        };
      }

      // Add thumbnail if uploaded
      if (req.files?.thumbnail) {
        contentData.media = {
          ...contentData.media,
          thumbnailUrl: req.files.thumbnail[0].path
        };
      }

      const education = new Education(contentData);
      await education.save();

      const populatedEducation = await Education.findById(education._id)
        .populate('metadata.author', 'name');

      res.status(201).json({
        success: true,
        message: 'Educational content created successfully',
        data: { education: populatedEducation }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create educational content',
        error: error.message
      });
    }
  }
);

// @route   GET /api/education
// @desc    Get educational content with filters
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      language,
      category,
      type,
      difficulty,
      search,
      featured,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { 
      isActive: true,
      'publication.status': 'published'
    };
    
    if (language) query.language = language;
    if (category) query.category = category;
    if (type) query.type = type;
    if (difficulty) query.difficulty = difficulty;
    if (featured === 'true') query.isFeatured = true;
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'metadata.tags': { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sort = {};
    if (sortBy === 'popularity') {
      sort['engagement.views'] = -1;
    } else if (sortBy === 'rating') {
      sort['engagement.rating.average'] = -1;
    } else {
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    }

    // Execute query with pagination
    const educationContent = await Education.find(query)
      .populate('metadata.author', 'name')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Education.countDocuments(query);

    // Update view counts if user is viewing
    if (req.user) {
      await Education.updateMany(
        { _id: { $in: educationContent.map(e => e._id) } },
        { $inc: { 'engagement.views': 1 } }
      );
    }

    res.json({
      success: true,
      data: {
        content: educationContent,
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
      message: 'Failed to fetch educational content',
      error: error.message
    });
  }
});

// @route   GET /api/education/:id
// @desc    Get educational content by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const education = await Education.findById(req.params.id)
      .populate('metadata.author', 'name');

    if (!education || !education.isActive || education.publication.status !== 'published') {
      return res.status(404).json({
        success: false,
        message: 'Educational content not found'
      });
    }

    // Update view count
    education.engagement.views += 1;
    await education.save();

    res.json({
      success: true,
      data: { education }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch educational content',
      error: error.message
    });
  }
});

// @route   PUT /api/education/:id
// @desc    Update educational content
// @access  Private (Admin)
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const education = await Education.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('metadata.author', 'name');

    if (!education) {
      return res.status(404).json({
        success: false,
        message: 'Educational content not found'
      });
    }

    res.json({
      success: true,
      message: 'Educational content updated successfully',
      data: { education }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update educational content',
      error: error.message
    });
  }
});

// @route   PUT /api/education/:id/publish
// @desc    Publish/unpublish educational content
// @access  Private (Admin)
router.put('/:id/publish', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;

    const education = await Education.findByIdAndUpdate(
      req.params.id,
      {
        'publication.status': status,
        'publication.reviewedBy': req.user._id,
        ...(status === 'published' && { 'publication.publishedDate': new Date() })
      },
      { new: true, runValidators: true }
    );

    if (!education) {
      return res.status(404).json({
        success: false,
        message: 'Educational content not found'
      });
    }

    res.json({
      success: true,
      message: `Content ${status} successfully`,
      data: { education }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update publication status',
      error: error.message
    });
  }
});

// @route   POST /api/education/:id/engage
// @desc    Record user engagement (like, download, completion)
// @access  Private
router.post('/:id/engage', authenticate, async (req, res) => {
  try {
    const { action, rating } = req.body; // action: 'like', 'download', 'complete', 'rate'

    const education = await Education.findById(req.params.id);

    if (!education) {
      return res.status(404).json({
        success: false,
        message: 'Educational content not found'
      });
    }

    // Update engagement metrics
    switch (action) {
      case 'like':
        education.engagement.likes += 1;
        break;
      case 'download':
        education.engagement.downloads += 1;
        break;
      case 'complete':
        education.engagement.completions += 1;
        break;
      case 'rate':
        if (rating >= 1 && rating <= 5) {
          const currentRating = education.engagement.rating;
          const newCount = currentRating.count + 1;
          const newAverage = ((currentRating.average * currentRating.count) + rating) / newCount;
          
          education.engagement.rating = {
            average: Math.round(newAverage * 10) / 10,
            count: newCount
          };
        }
        break;
    }

    await education.save();

    res.json({
      success: true,
      message: 'Engagement recorded successfully',
      data: { 
        action,
        engagement: education.engagement
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to record engagement',
      error: error.message
    });
  }
});

// @route   GET /api/education/stats
// @desc    Get educational content statistics
// @access  Private (Admin)
router.get('/stats', authenticate, authorize('admin'), async (req, res) => {
  try {
    const stats = await Education.aggregate([
      {
        $group: {
          _id: null,
          totalContent: { $sum: 1 },
          publishedContent: {
            $sum: { $cond: [{ $eq: ['$publication.status', 'published'] }, 1, 0] }
          },
          totalViews: { $sum: '$engagement.views' },
          totalDownloads: { $sum: '$engagement.downloads' },
          averageRating: { $avg: '$engagement.rating.average' }
        }
      }
    ]);

    // Content by language
    const languageStats = await Education.aggregate([
      { $match: { 'publication.status': 'published' } },
      {
        $group: {
          _id: '$language',
          count: { $sum: 1 },
          totalViews: { $sum: '$engagement.views' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Content by category
    const categoryStats = await Education.aggregate([
      { $match: { 'publication.status': 'published' } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalViews: { $sum: '$engagement.views' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalContent: 0,
          publishedContent: 0,
          totalViews: 0,
          totalDownloads: 0,
          averageRating: 0
        },
        languageStats,
        categoryStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch education statistics',
      error: error.message
    });
  }
});

module.exports = router;