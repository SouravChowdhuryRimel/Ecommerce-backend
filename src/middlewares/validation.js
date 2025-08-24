const { z } = require('zod');

// Catalog validation
const catalogValidation = {
  getProducts: (req, res, next) => {
    try {
      const schema = z.object({
        category: z.string().optional(),
        page: z.coerce.number().int().positive().optional(),
        limit: z.coerce.number().int().positive().max(100).optional(),
        search: z.string().optional()
      });
      
      schema.parse(req.query);
      next();
    } catch (error) {
      res.status(400).json({ error: error.errors });
    }
  }
};

// Cart validation
const cartValidation = {
  addToCart: (req, res, next) => {
    try {
      const schema = z.object({
        productId: z.string().length(24, 'Invalid product ID'),
        variantId: z.string().length(24, 'Invalid variant ID'),
        quantity: z.number().int().positive()
      });
      
      schema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({ error: error.errors });
    }
  },
  
  updateCartItem: (req, res, next) => {
    try {
      const schema = z.object({
        quantity: z.number().int().nonnegative()
      });
      
      schema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({ error: error.errors });
    }
  },
  
  applyPromo: (req, res, next) => {
    try {
      const schema = z.object({
        code: z.string().min(1, 'Promo code is required')
      });
      
      schema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({ error: error.errors });
    }
  }
};

// Order validation
const orderValidation = {
  createOrder: (req, res, next) => {
    try {
      const schema = z.object({
        customerInfo: z.object({
          email: z.string().email('Invalid email'),
          firstName: z.string().min(1, 'First name is required'),
          lastName: z.string().min(1, 'Last name is required'),
          address: z.object({
            street: z.string().min(1, 'Street address is required'),
            city: z.string().min(1, 'City is required'),
            state: z.string().min(1, 'State is required'),
            zipCode: z.string().min(1, 'Zip code is required'),
            country: z.string().min(1, 'Country is required')
          }).optional()
        })
      });
      
      schema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({ error: error.errors });
    }
  }
};

// Promo validation
const promoValidation = {
  createPromo: (req, res, next) => {
    try {
      const schema = z.object({
        code: z.string().min(1, 'Promo code is required'),
        description: z.string().min(1, 'Description is required'),
        discountType: z.enum(['percentage', 'fixed'], {
          required_error: 'Discount type is required'
        }),
        discountValue: z.number().positive('Discount value must be positive'),
        minOrderValue: z.number().nonnegative().optional(),
        maxDiscount: z.number().nonnegative().optional().nullable(),
        validFrom: z.coerce.date(),
        validUntil: z.coerce.date(),
        usageLimit: z.number().int().positive().optional().nullable(),
        isActive: z.boolean().optional()
      }).refine((data) => data.validUntil > data.validFrom, {
        message: 'Valid until must be after valid from',
        path: ['validUntil']
      });
      
      schema.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({ error: error.errors });
    }
  }
};

module.exports = {
  catalogValidation,
  cartValidation,
  orderValidation,
  promoValidation
};