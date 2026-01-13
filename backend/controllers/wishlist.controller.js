import User from "../models/user.model.js";
import Product from "../models/product.model.js";
import mongoose from "mongoose";

// Get user's wishlist
export const getWishlist = async (req, res) => {
	try {
		const userId = req.user._id;

		const user = await User.findById(userId)
			.populate({
				path: "wishlist.product",
				select: "name price image category stock isActive ratings",
			})
			.select("wishlist");

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Filter out inactive products
		const activeWishlist = user.wishlist.filter(
			(item) => item.product && item.product.isActive
		);

		res.status(200).json({
			success: true,
			data: {
				wishlist: activeWishlist,
				count: activeWishlist.length,
			},
		});
	} catch (error) {
		console.error("Error in getWishlist:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Add product to wishlist
export const addToWishlist = async (req, res) => {
	try {
		const userId = req.user._id;
		const { productId } = req.body;

		// Validate productId
		if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
			return res.status(400).json({
				success: false,
				message: "Valid product ID is required",
			});
		}

		// Check if product exists and is active
		const product = await Product.findById(productId);
		if (!product || !product.isActive) {
			return res.status(404).json({
				success: false,
				message: "Product not found or inactive",
			});
		}

		// Check if product is already in wishlist
		const user = await User.findById(userId);
		const existingWishlistItem = user.wishlist.find(
			(item) => item.product.toString() === productId
		);

		if (existingWishlistItem) {
			return res.status(400).json({
				success: false,
				message: "Product is already in your wishlist",
			});
		}

		// Add to wishlist
		user.wishlist.push({
			product: productId,
			addedAt: new Date(),
		});

		await user.save();

		// Populate the added product details
		await user.populate({
			path: "wishlist.product",
			select: "name price image category stock isActive ratings",
		});

		const addedItem = user.wishlist.find(
			(item) => item.product._id.toString() === productId
		);

		res.status(200).json({
			success: true,
			message: "Product added to wishlist successfully",
			data: {
				wishlistItem: addedItem,
				wishlistCount: user.wishlist.length,
			},
		});
	} catch (error) {
		console.error("Error in addToWishlist:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Remove product from wishlist
export const removeFromWishlist = async (req, res) => {
	try {
		const userId = req.user._id;
		const { productId } = req.params;

		// Validate productId
		if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
			return res.status(400).json({
				success: false,
				message: "Valid product ID is required",
			});
		}

		// Remove from wishlist
		const user = await User.findById(userId);
		const initialLength = user.wishlist.length;
		
		user.wishlist = user.wishlist.filter(
			(item) => item.product.toString() !== productId
		);

		if (user.wishlist.length === initialLength) {
			return res.status(404).json({
				success: false,
				message: "Product not found in wishlist",
			});
		}

		await user.save();

		res.status(200).json({
			success: true,
			message: "Product removed from wishlist successfully",
			data: {
				wishlistCount: user.wishlist.length,
			},
		});
	} catch (error) {
		console.error("Error in removeFromWishlist:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Check if product is in wishlist
export const checkWishlistStatus = async (req, res) => {
	try {
		const userId = req.user._id;
		const { productId } = req.params;

		// Validate productId
		if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
			return res.status(400).json({
				success: false,
				message: "Valid product ID is required",
			});
		}

		const user = await User.findById(userId).select("wishlist");
		const isInWishlist = user.wishlist.some(
			(item) => item.product.toString() === productId
		);

		res.status(200).json({
			success: true,
			data: {
				isInWishlist,
				productId,
			},
		});
	} catch (error) {
		console.error("Error in checkWishlistStatus:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Clear entire wishlist
export const clearWishlist = async (req, res) => {
	try {
		const userId = req.user._id;

		const user = await User.findById(userId);
		const clearedCount = user.wishlist.length;
		user.wishlist = [];

		await user.save();

		res.status(200).json({
			success: true,
			message: `Cleared ${clearedCount} items from wishlist`,
			data: {
				clearedCount,
				wishlistCount: 0,
			},
		});
	} catch (error) {
		console.error("Error in clearWishlist:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Move wishlist item to cart (if cart functionality exists)
export const moveToCart = async (req, res) => {
	try {
		const userId = req.user._id;
		const { productId } = req.body;

		// Validate productId
		if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
			return res.status(400).json({
				success: false,
				message: "Valid product ID is required",
			});
		}

		// Check if product exists and is active
		const product = await Product.findById(productId);
		if (!product || !product.isActive) {
			return res.status(404).json({
				success: false,
				message: "Product not found or inactive",
			});
		}

		// Check stock
		if (product.stock <= 0) {
			return res.status(400).json({
				success: false,
				message: "Product is out of stock",
			});
		}

		const user = await User.findById(userId);
		
		// Check if product is in wishlist
		const wishlistItemIndex = user.wishlist.findIndex(
			(item) => item.product.toString() === productId
		);

		if (wishlistItemIndex === -1) {
			return res.status(404).json({
				success: false,
				message: "Product not found in wishlist",
			});
		}

		// Remove from wishlist
		user.wishlist.splice(wishlistItemIndex, 1);
		await user.save();

		res.status(200).json({
			success: true,
			message: "Product moved from wishlist. Add to cart on frontend.",
			data: {
				productId,
				product: {
					_id: product._id,
					name: product.name,
					price: product.price,
					image: product.image,
					stock: product.stock,
				},
				wishlistCount: user.wishlist.length,
			},
		});
	} catch (error) {
		console.error("Error in moveToCart:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};