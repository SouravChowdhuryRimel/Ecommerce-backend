const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Promo = require("../models/Promo");

const generateOrderId = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD-${timestamp}${random}`;
};

const createOrder = async (req, res) => {
  try {
    const { token } = req.params;
    const { customerInfo } = req.body;
    
    const cart = await Cart.findOne({ token });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    if (cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }
    
    for (const item of cart.items) {
      const product = await Product.findById(item.productId);
      const variant = product.variants.id(item.variantId);
      
      if (!variant || variant.stock < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}` 
        });
      }
      
      variant.stock -= item.quantity;
      await product.save();
    }
    
    let promoDetails = null;
    if (cart.promoCode) {
      promoDetails = await Promo.findOne({ code: cart.promoCode });
      if (promoDetails) {
        promoDetails.usedCount += 1;
        await promoDetails.save();
      }
    }
    
    const order = new Order({
      orderId: generateOrderId(),
      cartToken: token,
      items: cart.items.map(item => ({
        productId: item.productId,
        variantId: item.variantId,
        name: '',
        variantName: '',
        quantity: item.quantity,
        price: item.price
      })),
      subtotal: cart.subtotal,
      discount: cart.discount,
      total: cart.total,
      promoCode: cart.promoCode,
      customerInfo
    });
    
    await order.save();
    await Cart.deleteOne({ token });
    
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getOrders = async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ error: 'Email query parameter is required' });
    }
    
    const orders = await Order.find({ 'customerInfo.email': email })
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createOrder,
  getOrder,
  getOrders
};