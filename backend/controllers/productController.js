const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const cloudinary = require('../config/cloudinary');

// Upload image helper to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: 'agromart_products' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// @desc Get all products with search, filter, sort, pagination
// @route GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const skip = (page - 1) * limit;

    let query = {};

    // Search term
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { composition: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Filters
    if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.brand) {
      query.brand = req.query.brand;
    }
    if (req.query.fertilizerType) {
      query.fertilizerType = req.query.fertilizerType;
    }
    if (req.query.isFeatured) {
      query.isFeatured = req.query.isFeatured === 'true';
    }
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    // Sorting
    let sort = { createdAt: -1 };
    if (req.query.sortBy) {
      if (req.query.sortBy === 'price_low') sort = { price: 1 };
      else if (req.query.sortBy === 'price_high') sort = { price: -1 };
      else if (req.query.sortBy === 'rating') sort = { averageRating: -1 };
      else if (req.query.sortBy === 'name') sort = { name: 1 };
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .populate('brand', 'name logo')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      count: products.length,
      total,
      pages: Math.ceil(total / limit),
      page,
      products
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single product detail
// @route GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('brand', 'name logo');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc Create new product (Shop Owner / Admin)
// @route POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const {
      name, description, sku, brand, fertilizerType,
      price, discountPrice, stock, unit, isFeatured, composition, usageInstructions, suitableCrops, problemsSolved
    } = req.body;

    let category = req.body.category;
    if (typeof category === 'string') {
      try {
        category = JSON.parse(category);
      } catch (e) {
        category = [category]; // Fallback if single ID string
      }
    }

    let problemsSolvedArr = [];
    if (typeof problemsSolved === 'string') {
      try {
        problemsSolvedArr = JSON.parse(problemsSolved);
      } catch (e) {
        problemsSolvedArr = [problemsSolved];
      }
    } else if (Array.isArray(problemsSolved)) {
      problemsSolvedArr = problemsSolved;
    }

    let imageUrls = [];

    // Handle Cloudinary upload if file uploaded
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const url = await uploadToCloudinary(file.buffer);
        imageUrls.push(url);
      }
    } else if (req.body.imageUrls) {
      imageUrls = Array.isArray(req.body.imageUrls) ? req.body.imageUrls : [req.body.imageUrls];
    }

    const product = await Product.create({
      name,
      description,
      sku: sku || `SKU-${Date.now()}`,
      category,
      brand,
      fertilizerType: fertilizerType || 'General',
      price: Number(price),
      discountPrice: Number(discountPrice || 0),
      stock: Number(stock || 0),
      unit: unit || '1 Kg',
      images: imageUrls.length > 0 ? imageUrls : ['https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=500&auto=format&fit=crop'],
      isFeatured: isFeatured === 'true' || isFeatured === true,
      composition: composition || '',
      usageInstructions: usageInstructions || '',
      suitableCrops: suitableCrops ? (typeof suitableCrops === 'string' ? suitableCrops.split(',') : suitableCrops) : [],
      problemsSolved: problemsSolvedArr
    });

    // Record initial stock history log
    await StockHistory.create({
      product: product._id,
      previousStock: 0,
      newStock: product.stock,
      changeQuantity: product.stock,
      type: 'Initial Stock',
      updatedBy: req.user._id,
      notes: 'Initial product stock creation'
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc Update product
// @route PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const oldStock = product.stock;

    // Handle Cloudinary upload if new images uploaded
    if (req.files && req.files.length > 0) {
      let imageUrls = [];
      for (const file of req.files) {
        const url = await uploadToCloudinary(file.buffer);
        imageUrls.push(url);
      }
      req.body.images = imageUrls;
    }

    if (req.body.suitableCrops && typeof req.body.suitableCrops === 'string') {
      req.body.suitableCrops = req.body.suitableCrops.split(',').map(c => c.trim());
    }

    if (req.body.category && typeof req.body.category === 'string') {
      try {
        req.body.category = JSON.parse(req.body.category);
      } catch (e) {
        req.body.category = [req.body.category];
      }
    }

    if (req.body.problemsSolved && typeof req.body.problemsSolved === 'string') {
      try {
        req.body.problemsSolved = JSON.parse(req.body.problemsSolved);
      } catch (e) {
        req.body.problemsSolved = [req.body.problemsSolved];
      }
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Log stock history if stock changed
    if (req.body.stock !== undefined && Number(req.body.stock) !== oldStock) {
      const newStockNum = Number(req.body.stock);
      await StockHistory.create({
        product: product._id,
        previousStock: oldStock,
        newStock: newStockNum,
        changeQuantity: newStockNum - oldStock,
        type: newStockNum > oldStock ? 'Stock Restock' : 'Manual Adjustment',
        updatedBy: req.user._id,
        notes: `Stock updated from ${oldStock} to ${newStockNum}`
      });
    }

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc Delete Product
// @route DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await product.deleteOne();
    res.json({ success: true, message: 'Product removed' });
  } catch (error) {
    next(error);
  }
};

// @desc Get Low Stock Products Alert List
// @route GET /api/products/low-stock
const getLowStockProducts = async (req, res, next) => {
  try {
    const threshold = parseInt(req.query.threshold, 10) || 10;
    const products = await Product.find({ stock: { $lte: threshold } })
      .populate('category', 'name')
      .populate('brand', 'name')
      .sort({ stock: 1 });

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};


// @desc Get all unique symptoms from problemsSolved
// @route GET /api/products/symptoms
const getAllSymptoms = async (req, res, next) => {
  try {
    const products = await Product.find({}, 'problemsSolved');
    let symptomsSet = new Set();
    
    products.forEach(p => {
      if (p.problemsSolved && p.problemsSolved.length > 0) {
        p.problemsSolved.forEach(s => {
          try {
            const parsed = JSON.parse(s);
            if (Array.isArray(parsed)) {
              parsed.forEach(item => symptomsSet.add(item));
            } else {
              symptomsSet.add(parsed);
            }
          } catch(e) {
            symptomsSet.add(s);
          }
        });
      }
    });

    const symptoms = Array.from(symptomsSet).filter(Boolean).map(s => s.trim());
    res.json({ success: true, symptoms });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllSymptoms,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts
};
