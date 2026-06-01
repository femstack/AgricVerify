const express = require('express');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { validate, productValidation } = require('../middleware/validation');
const { uploadImage, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// @route   POST /api/products
// @desc    Create new product
// @access  Private (Supplier/Admin)
router.post('/', 
  authenticate, 
  authorize('supplier', 'admin'),
  uploadImage.array('images', 5),
  handleUploadError,
  validate(productValidation.create),
  async (req, res) => {
    try {
      // Find supplier
      let supplierId;
      if (req.user.role === 'supplier') {
        const supplier = await Supplier.findOne({ userId: req.user._id });
        if (!supplier) {
          return res.status(400).json({
            success: false,
            message: 'Supplier profile not found. Please create supplier profile first.'
          });
        }
        supplierId = supplier._id;
      } else {
        supplierId = req.body.supplierId;
      }

      // Generate unique codes
      const uniqueCode = 'AGR' + Date.now().toString().slice(-6) + Math.random().toString(36).substr(2, 3).toUpperCase();
      const qrCodeData = JSON.stringify({
        code: uniqueCode,
        product: req.validatedData.name,
        supplier: supplierId
      });
      
      const qrCodeUrl = await QRCode.toDataURL(qrCodeData);

      // Process uploaded images
      const images = req.files ? req.files.map((file, index) => ({
        url: file.path,
        publicId: file.filename,
        caption: req.body.captions ? req.body.captions[index] : '',
        isPrimary: index === 0
      })) : [];

      const productData = {
        ...req.validatedData,
        supplierId,
        productCodes: {
          qrCode: qrCodeUrl,
          uniqueCode,
          batchNumber: req.body.batchNumber || 'BATCH' + Date.now().toString().slice(-6)
        },
        images
      };

      const product = new Product(productData);
      await product.save();

      // Add product to supplier's products array
      await Supplier.findByIdAndUpdate(supplierId, {
        $push: { products: product._id }
      });

      const populatedProduct = await Product.findById(product._id)
        .populate('supplierId', 'companyName contactPerson businessAddress');

      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: { product: populatedProduct }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create product',
        error: error.message
      });
    }
  }
);

// @route   GET /api/products
// @desc    Get all products with filters
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      verified = 'true',
      preOrder,
      supplierId,
      search,
      minPrice,
      maxPrice,
      state,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { isActive: true };
    
    if (verified === 'true') {
      query['verification.status'] = 'genuine';
    }
    
    if (category) query.category = category;
    if (supplierId) query.supplierId = supplierId;
    if (preOrder !== undefined) query['inventory.preOrderAvailable'] = preOrder === 'true';
    
    if (minPrice || maxPrice) {
      query['pricing.price'] = {};
      if (minPrice) query['pricing.price'].$gte = parseFloat(minPrice);
      if (maxPrice) query['pricing.price'].$lte = parseFloat(maxPrice);
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'manufacturer.name': { $regex: search, $options: 'i' } },
        { 'usage.targetCrops': { $regex: search, $options: 'i' } }
      ];
    }

    // If state filter is provided, filter by supplier location
    if (state) {
      const supplierIds = await Supplier.find({ 'businessAddress.state': state })
        .distinct('_id');
      query.supplierId = { $in: supplierIds };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const products = await Product.find(query)
      .populate('supplierId', 'companyName businessAddress rating')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Product.countDocuments(query);

    // Update view counts if user is authenticated
    if (req.user) {
      await Product.updateMany(
        { _id: { $in: products.map(p => p._id) } },
        { $inc: { 'analytics.viewCount': 1 } }
      );
    }

    res.json({
      success: true,
      data: {
        products,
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
      message: 'Failed to fetch products',
      error: error.message
    });
  }
});

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('supplierId', 'companyName contactPerson businessAddress rating certifications');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Update view count
    product.analytics.viewCount += 1;
    await product.save();

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (Supplier owner/Admin)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check ownership or admin role
    if (req.user.role !== 'admin') {
      const supplier = await Supplier.findById(product.supplierId);
      if (!supplier || supplier.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this product'
        });
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('supplierId', 'companyName contactPerson');

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product: updatedProduct }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
});

// @route   PUT /api/products/:id/verify
// @desc    Verify product authenticity (admin only)
// @access  Private (Admin)
router.put('/:id/verify', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { status, notes } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        'verification.status': status,
        'verification.verifiedBy': req.user._id,
        'verification.verificationDate': new Date(),
        'verification.verificationNotes': notes
      },
      { new: true, runValidators: true }
    ).populate('supplierId', 'companyName');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: `Product marked as ${status}`,
      data: { product }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to verify product',
      error: error.message
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product (soft delete)
// @access  Private (Supplier owner/Admin)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check ownership or admin role
    if (req.user.role !== 'admin') {
      const supplier = await Supplier.findById(product.supplierId);
      if (!supplier || supplier.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to delete this product'
        });
      }
    }

    // Soft delete
    product.isActive = false;
    await product.save();

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message
    });
  }
});

module.exports = router;