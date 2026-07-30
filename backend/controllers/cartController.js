const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Combo = require('../models/Combo');

// Helper to recalculate cart total
const calculateCartTotal = (items) => {
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
};

// @desc Get user cart
// @route GET /api/cart
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product', 'name price discountPrice unit images stock')
      .populate('items.combo', 'name comboPrice originalPrice images stock');

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [], totalAmount: 0 });
    }

    res.json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc Add item to cart
// @route POST /api/cart/add
const addToCart = async (req, res, next) => {
  try {
    const { productId, comboId, itemType, quantity } = req.body;
    const qty = parseInt(quantity, 10) || 1;

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    let price = 0;
    if (itemType === 'Combo' || comboId) {
      const combo = await Combo.findById(comboId || productId);
      if (!combo) return res.status(404).json({ success: false, message: 'Combo pack not found' });
      price = combo.comboPrice;

      const existingIndex = cart.items.findIndex(item => item.combo && item.combo.toString() === combo._id.toString());
      if (existingIndex > -1) {
        cart.items[existingIndex].quantity += qty;
      } else {
        cart.items.push({ itemType: 'Combo', combo: combo._id, quantity: qty, price });
      }
    } else {
      const product = await Product.findById(productId);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
      price = product.discountPrice > 0 ? product.discountPrice : product.price;

      const existingIndex = cart.items.findIndex(item => item.product && item.product.toString() === product._id.toString());
      if (existingIndex > -1) {
        cart.items[existingIndex].quantity += qty;
      } else {
        cart.items.push({ itemType: 'Product', product: product._id, quantity: qty, price });
      }
    }

    cart.totalAmount = calculateCartTotal(cart.items);
    await cart.save();

    cart = await Cart.findById(cart._id)
      .populate('items.product', 'name price discountPrice unit images stock')
      .populate('items.combo', 'name comboPrice originalPrice images stock');

    res.json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc Update item quantity
// @route PUT /api/cart/item/:itemId
const updateCartItemQuantity = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const newQty = parseInt(quantity, 10);

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Cart item not found' });

    if (newQty <= 0) {
      item.deleteOne();
    } else {
      item.quantity = newQty;
    }

    cart.totalAmount = calculateCartTotal(cart.items);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name price discountPrice unit images stock')
      .populate('items.combo', 'name comboPrice originalPrice images stock');

    res.json({ success: true, cart: updatedCart });
  } catch (error) {
    next(error);
  }
};

// @desc Remove item from cart
// @route DELETE /api/cart/item/:itemId
const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    cart.items = cart.items.filter(item => item._id.toString() !== req.params.itemId);
    cart.totalAmount = calculateCartTotal(cart.items);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name price discountPrice unit images stock')
      .populate('items.combo', 'name comboPrice originalPrice images stock');

    res.json({ success: true, cart: updatedCart });
  } catch (error) {
    next(error);
  }
};

// @desc Clear cart
// @route DELETE /api/cart
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      cart.totalAmount = 0;
      await cart.save();
    }
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart
};
