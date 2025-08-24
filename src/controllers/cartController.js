const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Promo = require("../models/Promo");
const { v4: uuidv4 } = require("uuid");

const calculateCartTotals = (items, promo = null) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;
  let total = subtotal;
  
  if (promo && subtotal >= promo.minOrderValue) {
    if (promo.discountType === 'percentage') {
      discount = (subtotal * promo.discountValue) / 100;
      if (promo.maxDiscount && discount > promo.maxDiscount) {
        discount = promo.maxDiscount;
      }
    } else {
      discount = promo.discountValue;
    }
    
    total = Math.max(0, subtotal - discount);
  }
  
  return { subtotal, discount, total };
};

const getOrCreateCart = async (req, res) => {
  try {
    let { token } = req.query;
    
    let cart;
    if (token) {
      cart = await Cart.findOne({ token });
    }
    
    if (!cart) {
      token = uuidv4();
      cart = new Cart({ token });
      await cart.save();
    }
    
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const addToCart = async (req, res) => {
  try {
    const { token } = req.params;
    const { productId, variantId, quantity } = req.body;
    
    const cart = await Cart.findOne({ token });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const variant = product.variants.id(variantId);
    if (!variant) {
      return res.status(404).json({ error: 'Variant not found' });
    }
    
    if (variant.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }
    
    const existingItemIndex = cart.items.findIndex(
      item => item.variantId.toString() === variantId
    );
    
    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({
        productId,
        variantId,
        quantity,
        price: variant.price
      });
    }
    
    const totals = calculateCartTotals(cart.items);
    cart.subtotal = totals.subtotal;
    cart.discount = totals.discount;
    cart.total = totals.total;
    
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { token, itemId } = req.params;
    const { quantity } = req.body;
    
    const cart = await Cart.findOne({ token });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    const itemIndex = cart.items.findIndex(item => item._id.toString() === itemId);
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }
    
    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      const item = cart.items[itemIndex];
      const product = await Product.findById(item.productId);
      const variant = product.variants.id(item.variantId);
      
      if (variant.stock < quantity) {
        return res.status(400).json({ error: 'Insufficient stock' });
      }
      
      cart.items[itemIndex].quantity = quantity;
    }
    
    const totals = calculateCartTotals(cart.items);
    cart.subtotal = totals.subtotal;
    cart.discount = totals.discount;
    cart.total = totals.total;
    
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const removeCartItem = async (req, res) => {
  try {
    const { token, itemId } = req.params;
    
    const cart = await Cart.findOne({ token });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    const itemIndex = cart.items.findIndex(item => item._id.toString() === itemId);
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }
    
    cart.items.splice(itemIndex, 1);
    
    const totals = calculateCartTotals(cart.items);
    cart.subtotal = totals.subtotal;
    cart.discount = totals.discount;
    cart.total = totals.total;
    
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const applyPromo = async (req, res) => {
  try {
    const { token } = req.params;
    const { code } = req.body;
    
    const cart = await Cart.findOne({ token });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    const promo = await Promo.findOne({ 
      code: code.toUpperCase(), 
      isActive: true,
      validFrom: { $lte: new Date() },
      validUntil: { $gte: new Date() }
    });
    
    if (!promo) {
      return res.status(404).json({ error: 'Invalid or expired promo code' });
    }
    
    if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
      return res.status(400).json({ error: 'Promo code usage limit exceeded' });
    }
    
    cart.promoCode = promo.code;
    
    const totals = calculateCartTotals(cart.items, promo);
    cart.subtotal = totals.subtotal;
    cart.discount = totals.discount;
    cart.total = totals.total;
    
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getOrCreateCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  applyPromo
};