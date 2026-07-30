const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc Add Product Review
// @route POST /api/reviews
const addReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const alreadyReviewed = await Review.findOne({
      product: productId,
      user: req.user._id
    });

    if (alreadyReviewed) {
      alreadyReviewed.rating = Number(rating);
      alreadyReviewed.comment = comment;
      await alreadyReviewed.save();
    } else {
      await Review.create({
        product: productId,
        user: req.user._id,
        userName: req.user.name,
        rating: Number(rating),
        comment
      });
    }

    // Recalculate average rating for product
    const reviews = await Review.find({ product: productId });
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);

    product.numReviews = reviews.length;
    product.averageRating = Number((totalRating / reviews.length).toFixed(1));
    await product.save();

    res.status(201).json({ success: true, message: 'Review added successfully', averageRating: product.averageRating });
  } catch (error) {
    next(error);
  }
};

// @desc Get Product Reviews
// @route GET /api/reviews/:productId
const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 });
    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    next(error);
  }
};

module.exports = { addReview, getProductReviews };
