const Combo = require('../models/Combo');
const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: 'agromart_combos' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// @desc Get all combos
// @route GET /api/combos
const getCombos = async (req, res, next) => {
  try {
    const combos = await Combo.find()
      .populate({
        path: 'products.product',
        select: 'name price images unit fertilizerType'
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: combos.length, combos });
  } catch (error) {
    next(error);
  }
};

// @desc Get single combo
// @route GET /api/combos/:id
const getComboById = async (req, res, next) => {
  try {
    const combo = await Combo.findById(req.params.id)
      .populate({
        path: 'products.product',
        select: 'name price images unit fertilizerType composition usageInstructions'
      });

    if (!combo) {
      return res.status(404).json({ success: false, message: 'Combo pack not found' });
    }

    res.json({ success: true, combo });
  } catch (error) {
    next(error);
  }
};

// @desc Create Combo Pack (Shop Owner / Admin)
// @route POST /api/combos
const createCombo = async (req, res, next) => {
  try {
    const { name, description, comboPrice, originalPrice: reqOriginalPrice, stock, targetCrop, isFeatured } = req.body;
    let { products } = req.body;

    if (typeof products === 'string') {
      try {
        products = JSON.parse(products);
      } catch (e) {
        products = [];
      }
    }
    
    if (!Array.isArray(products)) {
      products = [];
    }

    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const url = await uploadToCloudinary(file.buffer);
        imageUrls.push(url);
      }
    } else if (req.body.images) {
      imageUrls = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    // Calculate original price sum if not manually provided
    let originalPrice = 0;
    if (reqOriginalPrice !== undefined && reqOriginalPrice !== '') {
      originalPrice = Number(reqOriginalPrice);
    } else {
      for (const p of products) {
        const prodObj = await Product.findById(p.product);
        if (prodObj) {
          originalPrice += prodObj.price * (p.quantity || 1);
        }
      }
    }

    const savingsPercentage = originalPrice > 0 
      ? Math.round(((originalPrice - Number(comboPrice)) / originalPrice) * 100)
      : 0;

    const combo = await Combo.create({
      name,
      description,
      products,
      originalPrice,
      comboPrice: Number(comboPrice),
      savingsPercentage,
      stock: Number(stock || 10),
      images: imageUrls.length > 0 ? imageUrls : ['https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=500&auto=format&fit=crop'],
      targetCrop: targetCrop || 'All Crops',
      isFeatured: isFeatured !== undefined ? isFeatured : true
    });

    res.status(201).json({ success: true, combo });
  } catch (error) {
    next(error);
  }
};

// @desc Update Combo Pack
// @route PUT /api/combos/:id
const updateCombo = async (req, res, next) => {
  try {
    let combo = await Combo.findById(req.params.id);
    if (!combo) {
      return res.status(404).json({ success: false, message: 'Combo pack not found' });
    }

    if (req.body.products && typeof req.body.products === 'string') {
      try {
        req.body.products = JSON.parse(req.body.products);
      } catch (e) {
        req.body.products = [];
      }
    }

    if (req.files && req.files.length > 0) {
      let imageUrls = [];
      for (const file of req.files) {
        const url = await uploadToCloudinary(file.buffer);
        imageUrls.push(url);
      }
      req.body.images = imageUrls;
    }

    if (req.body.products || req.body.comboPrice || req.body.originalPrice !== undefined) {
      let prods = req.body.products || combo.products;
      if (!Array.isArray(prods)) {
        prods = [];
      }
      const cPrice = req.body.comboPrice !== undefined ? Number(req.body.comboPrice) : combo.comboPrice;

      let originalPrice = 0;
      if (req.body.originalPrice !== undefined && req.body.originalPrice !== '') {
        originalPrice = Number(req.body.originalPrice);
      } else {
        for (const p of prods) {
          const prodObj = await Product.findById(p.product);
          if (prodObj) {
            originalPrice += prodObj.price * (p.quantity || 1);
          }
        }
      }
      
      req.body.originalPrice = originalPrice;
      req.body.savingsPercentage = originalPrice > 0 
        ? Math.round(((originalPrice - cPrice) / originalPrice) * 100)
        : 0;
    }

    combo = await Combo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('products.product');

    res.json({ success: true, combo });
  } catch (error) {
    next(error);
  }
};

// @desc Delete Combo Pack
// @route DELETE /api/combos/:id
const deleteCombo = async (req, res, next) => {
  try {
    const combo = await Combo.findById(req.params.id);
    if (!combo) {
      return res.status(404).json({ success: false, message: 'Combo pack not found' });
    }

    await combo.deleteOne();
    res.json({ success: true, message: 'Combo pack removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCombos,
  getComboById,
  createCombo,
  updateCombo,
  deleteCombo
};
