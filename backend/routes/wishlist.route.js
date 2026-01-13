import express from "express";
import {
	getWishlist,
	addToWishlist,
	removeFromWishlist,
	checkWishlistStatus,
	clearWishlist,
	moveToCart,
} from "../controllers/wishlist.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// All wishlist routes require authentication
router.use(authenticate);

// Get user's wishlist
router.get("/", getWishlist);

// Add product to wishlist
router.post("/add", addToWishlist);

// Remove product from wishlist
router.delete("/remove/:productId", removeFromWishlist);

// Check if product is in wishlist
router.get("/check/:productId", checkWishlistStatus);

// Clear entire wishlist
router.delete("/clear", clearWishlist);

// Move wishlist item to cart
router.post("/move-to-cart", moveToCart);

export default router;