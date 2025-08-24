const Promo = require("../models/Promo");

const createPromo = async (req, res) => {
  try {
    const promoData = req.body;
    promoData.code = promoData.code.toUpperCase();
    
    const promo = new Promo(promoData);
    await promo.save();
    
    res.status(201).json(promo);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Promo code already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getPromos = async (req, res) => {
  try {
    const promos = await Promo.find({ isActive: true })
      .sort({ createdAt: -1 });
    
    res.json(promos);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const validatePromo = async (req, res) => {
  try {
    const { code } = req.params;
    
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
    
    res.json(promo);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createPromo,
  getPromos,
  validatePromo
};