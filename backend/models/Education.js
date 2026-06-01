const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  content: {
    type: String,
    maxlength: [10000, 'Content cannot exceed 10000 characters']
  },
  type: {
    type: String,
    enum: ['video', 'audio', 'infographic', 'article', 'quiz'],
    required: true
  },
  language: {
    type: String,
    enum: ['en', 'yo', 'ha', 'ig', 'pi'],
    required: true
  },
  category: {
    type: String,
    enum: ['verification', 'safety', 'quality', 'farming_techniques', 'market_info', 'regulations'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  media: {
    fileUrl: String,
    thumbnailUrl: String,
    duration: String, // for video/audio content
    fileSize: Number,
    format: String // mp4, mp3, pdf, jpg, etc.
  },
  metadata: {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    tags: [String],
    targetAudience: [String], // farmers, suppliers, general
    prerequisites: [String],
    learningObjectives: [String]
  },
  engagement: {
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    downloads: {
      type: Number,
      default: 0
    },
    completions: {
      type: Number,
      default: 0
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
    }
  },
  accessibility: {
    hasSubtitles: {
      type: Boolean,
      default: false
    },
    hasTranscript: {
      type: Boolean,
      default: false
    },
    isOfflineAvailable: {
      type: Boolean,
      default: false
    },
    fileSize: Number // for offline download consideration
  },
  publication: {
    status: {
      type: String,
      enum: ['draft', 'review', 'published', 'archived'],
      default: 'draft'
    },
    publishedDate: Date,
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    featuredUntil: Date
  },
  localization: {
    originalLanguage: String,
    translations: [{
      language: String,
      title: String,
      description: String,
      content: String,
      mediaUrl: String
    }]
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
educationSchema.index({ language: 1 });
educationSchema.index({ category: 1 });
educationSchema.index({ type: 1 });
educationSchema.index({ 'publication.status': 1 });
educationSchema.index({ 'engagement.views': -1 });
educationSchema.index({ createdAt: -1 });
educationSchema.index({ tags: 1 });

module.exports = mongoose.model('Education', educationSchema);