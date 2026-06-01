const Joi = require('joi');

// User validation schemas
const userValidation = {
  register: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
    password: Joi.string().min(6).max(128).required(),
    role: Joi.string().valid('farmer', 'supplier', 'admin').default('farmer'),
    location: Joi.object({
      coordinates: Joi.array().items(Joi.number()).length(2),
      state: Joi.string().required(),
      lga: Joi.string(),
      address: Joi.string()
    }).required(),
    languagePreference: Joi.string().valid('en', 'yo', 'ha', 'ig', 'pi').default('en'),
    farmDetails: Joi.object({
      farmSize: Joi.string(),
      primaryCrops: Joi.array().items(Joi.string()),
      farmingExperience: Joi.number().min(0)
    }),
    supplierDetails: Joi.object({
      companyRegistrationNumber: Joi.string(),
      businessLicense: Joi.string()
    })
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  updateProfile: Joi.object({
    name: Joi.string().min(2).max(100),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/),
    location: Joi.object({
      coordinates: Joi.array().items(Joi.number()).length(2),
      state: Joi.string(),
      lga: Joi.string(),
      address: Joi.string()
    }),
    languagePreference: Joi.string().valid('en', 'yo', 'ha', 'ig', 'pi'),
    farmDetails: Joi.object({
      farmSize: Joi.string(),
      primaryCrops: Joi.array().items(Joi.string()),
      farmingExperience: Joi.number().min(0)
    })
  })
};

// Product validation schemas
const productValidation = {
  create: Joi.object({
    name: Joi.string().min(2).max(200).required(),
    description: Joi.string().max(1000),
    category: Joi.string().valid('seeds', 'fertilizers', 'pesticides', 'tools', 'equipment', 'animal-feed', 'irrigation').required(),
    subcategory: Joi.string(),
    manufacturer: Joi.object({
      name: Joi.string().required(),
      country: Joi.string(),
      website: Joi.string().uri()
    }).required(),
    pricing: Joi.object({
      price: Joi.number().min(0).required(),
      currency: Joi.string().default('NGN'),
      unit: Joi.string()
    }).required(),
    specifications: Joi.object({
      weight: Joi.string(),
      volume: Joi.string(),
      activeIngredients: Joi.array().items(Joi.string()),
      applicationRate: Joi.string(),
      storageInstructions: Joi.string(),
      safetyInstructions: Joi.string()
    }),
    usage: Joi.object({
      targetCrops: Joi.array().items(Joi.string()),
      applicationMethod: Joi.string(),
      seasonality: Joi.array().items(Joi.string()),
      soilType: Joi.array().items(Joi.string())
    }),
    dates: Joi.object({
      manufacturingDate: Joi.date(),
      expiryDate: Joi.date(),
      registrationDate: Joi.date()
    })
  })
};

// Report validation schemas
const reportValidation = {
  create: Joi.object({
    productDetails: Joi.object({
      name: Joi.string().required(),
      code: Joi.string(),
      category: Joi.string(),
      suspectedManufacturer: Joi.string(),
      purchasePrice: Joi.number().min(0),
      purchaseDate: Joi.date()
    }).required(),
    supplierInfo: Joi.object({
      name: Joi.string(),
      location: Joi.string(),
      contactInfo: Joi.string(),
      businessType: Joi.string()
    }),
    incident: Joi.object({
      description: Joi.string().min(10).max(2000).required(),
      severity: Joi.string().valid('low', 'medium', 'high', 'critical').required(),
      damageType: Joi.string().valid('crop_damage', 'financial_loss', 'health_concern', 'poor_quality', 'packaging_issues'),
      estimatedLoss: Joi.number().min(0)
    }).required(),
    location: Joi.object({
      coordinates: Joi.array().items(Joi.number()).length(2).required(),
      state: Joi.string().required(),
      lga: Joi.string(),
      address: Joi.string(),
      landmark: Joi.string()
    }).required(),
    isAnonymous: Joi.boolean().default(false)
  })
};

// Verification validation schemas
const verificationValidation = {
  verify: Joi.object({
    code: Joi.string().required(),
    method: Joi.string().valid('qr_scan', 'manual_entry', 'ussd', 'sms').required(),
    location: Joi.object({
      coordinates: Joi.array().items(Joi.number()).length(2),
      state: Joi.string(),
      lga: Joi.string(),
      address: Joi.string()
    }),
    additionalData: Joi.object({
      supplierClaimed: Joi.string(),
      purchaseDate: Joi.date(),
      purchasePrice: Joi.number().min(0),
      suspiciousIndicators: Joi.array().items(Joi.string())
    })
  })
};

// Education validation schemas
const educationValidation = {
  create: Joi.object({
    title: Joi.string().min(5).max(200).required(),
    description: Joi.string().min(10).max(500).required(),
    content: Joi.string().max(10000),
    type: Joi.string().valid('video', 'audio', 'infographic', 'article', 'quiz').required(),
    language: Joi.string().valid('en', 'yo', 'ha', 'ig', 'pi').required(),
    category: Joi.string().valid('verification', 'safety', 'quality', 'farming_techniques', 'market_info', 'regulations').required(),
    difficulty: Joi.string().valid('beginner', 'intermediate', 'advanced').default('beginner'),
    metadata: Joi.object({
      tags: Joi.array().items(Joi.string()),
      targetAudience: Joi.array().items(Joi.string()),
      prerequisites: Joi.array().items(Joi.string()),
      learningObjectives: Joi.array().items(Joi.string())
    })
  })
};

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    req.validatedData = value;
    next();
  };
};

module.exports = {
  validate,
  userValidation,
  productValidation,
  reportValidation,
  verificationValidation,
  educationValidation
};