const express = require("express");
const userController = require("../controllers/userController.js");
const middleware = require("../middlewares/authVerification.js");

// Import e-commerce controllers
const catalogController = require("../controllers/catalogController.js");
const cartController = require("../controllers/cartController.js");
const orderController = require("../controllers/orderController.js");
const promoController = require("../controllers/promoController.js");

let router = express.Router();

// Register a new user

router.post("/register", userController.register);
router.post("/login", userController.login);
router.get("/user", middleware, userController.user);
router.get("/logout", middleware, userController.logout);
router.put("/user-update", middleware, userController.userUpdate);



// E-COMMERCE ROUTES

// Catalog routes
router.get("/catalog", catalogController.getProducts);
router.get("/catalog/:id", catalogController.getProduct);

// Cart routes
router.get("/cart", cartController.getOrCreateCart);
router.post("/cart/:token/items", cartController.addToCart);
router.put("/cart/:token/items/:itemId", cartController.updateCartItem);
router.delete("/cart/:token/items/:itemId", cartController.removeCartItem);
router.post("/cart/:token/promo", cartController.applyPromo);

// Order routes
router.post("/order/:token", orderController.createOrder);
router.get("/order/:id", orderController.getOrder);
router.get("/orders", orderController.getOrders);

// Promo routes (admin only)
router.post("/promo", middleware, promoController.createPromo);
router.get("/promo", promoController.getPromos);
router.get("/promo/validate/:code", promoController.validatePromo);


module.exports = router;
