import mongoose from "mongoose";
import Review from "../models/review.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";

// Create a new review
export const createReview = async (req, res) => {
	try {
		const { productId, rating, title, comment, images } = req.body;
		const userId = req.user._id;

		// Check if product exists
		const product = await Product.findById(productId);
		if (!product) {
			return res.status(404).json({
				success: false,
				message: "Product not found",
			});
		}

		// Check if user already reviewed this product
		const existingReview = await Review.findOne({
			product: productId,
			user: userId,
		});

		if (existingReview) {
			return res.status(400).json({
				success: false,
				message: "You have already reviewed this product. You can edit your existing review.",
			});
		}

		// Create the review
		const review = new Review({
			product: productId,
			user: userId,
			rating,
			title,
			comment,
			images: images || [],
		});

		await review.save();

		// Populate user details
		await review.populate({
			path: "user",
			select: "name email",
		});

		res.status(201).json({
			success: true,
			message: "Review submitted successfully",
			data: review,
		});
	} catch (error) {
		console.error("Create review error:", error);
		
		// Handle duplicate review error
		if (error.code === 11000) {
			return res.status(400).json({
				success: false,
				message: "You have already reviewed this product",
			});
		}

		res.status(500).json({
			success: false,
			message: "Failed to submit review",
		});
	}
};

// Get all reviews for a product
export const getProductReviews = async (req, res) => {
	try {
		const { productId } = req.params;
		const {
			page = 1,
			limit = 10,
			sortBy = "createdAt",
			order = "desc",
			rating,
			verifiedOnly = false,
		} = req.query;

		const skip = (page - 1) * limit;

		// Build filter
		const filter = {
			product: productId,
			isApproved: true,
		};

		if (rating) {
			filter.rating = parseInt(rating);
		}

		if (verifiedOnly === "true") {
			filter.verifiedPurchase = true;
		}

		// Build sort
		const sortOrder = order === "asc" ? 1 : -1;
		let sort = {};

		if (sortBy === "helpful") {
			sort = { "helpful.count": sortOrder, createdAt: -1 };
		} else if (sortBy === "rating") {
			sort = { rating: sortOrder, createdAt: -1 };
		} else {
			sort = { [sortBy]: sortOrder };
		}

		// Get reviews
		const reviews = await Review.find(filter)
			.populate({
				path: "user",
				select: "name",
			})
			.populate({
				path: "adminResponse.respondedBy",
				select: "name",
			})
			.sort(sort)
			.skip(skip)
			.limit(parseInt(limit));

		const total = await Review.countDocuments(filter);

		// Get rating distribution
		const ratingDistribution = await Review.aggregate([
			{
				$match: { product: new mongoose.Types.ObjectId(productId), isApproved: true },
			},
			{
				$group: {
					_id: "$rating",
					count: { $sum: 1 },
				},
			},
			{
				$sort: { _id: -1 },
			},
		]);

		// Get summary stats
		const stats = await Review.calculateAverageRating(productId);

		res.status(200).json({
			success: true,
			data: {
				reviews,
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total,
					pages: Math.ceil(total / limit),
				},
				stats: {
					averageRating: stats.average,
					totalReviews: stats.count,
					ratingDistribution,
				},
			},
		});
	} catch (error) {
		console.error("Get product reviews error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to fetch reviews",
		});
	}
};

// Get user's own review for a product
export const getUserReviewForProduct = async (req, res) => {
	try {
		const { productId } = req.params;
		const userId = req.user._id;

		const review = await Review.findOne({
			product: productId,
			user: userId,
		}).populate({
			path: "user",
			select: "name email",
		});

		if (!review) {
			return res.status(404).json({
				success: false,
				message: "Review not found",
			});
		}

		res.status(200).json({
			success: true,
			data: review,
		});
	} catch (error) {
		console.error("Get user review error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to fetch review",
		});
	}
};

// Check if user can review a product
export const canUserReview = async (req, res) => {
	try {
		const { productId } = req.params;
		const userId = req.user._id;

		// Check if user has purchased the product
		const hasPurchased = await Order.exists({
			user: userId,
			"items.product": productId,
			paymentStatus: "completed",
		});

		// Check if user already reviewed
		const hasReviewed = await Review.exists({
			product: productId,
			user: userId,
		});

		res.status(200).json({
			success: true,
			data: {
				canReview: hasPurchased && !hasReviewed,
				hasPurchased: !!hasPurchased,
				hasReviewed: !!hasReviewed,
			},
		});
	} catch (error) {
		console.error("Can user review error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to check review eligibility",
		});
	}
};

// Update a review
export const updateReview = async (req, res) => {
	try {
		const { id } = req.params;
		const { rating, title, comment, images } = req.body;
		const userId = req.user._id;

		const review = await Review.findById(id);

		if (!review) {
			return res.status(404).json({
				success: false,
				message: "Review not found",
			});
		}

		// Check if user owns the review
		if (review.user.toString() !== userId.toString()) {
			return res.status(403).json({
				success: false,
				message: "You can only edit your own reviews",
			});
		}

		// Update fields
		if (rating !== undefined) review.rating = rating;
		if (title) review.title = title;
		if (comment) review.comment = comment;
		if (images !== undefined) review.images = images;

		await review.save();

		await review.populate({
			path: "user",
			select: "name email",
		});

		res.status(200).json({
			success: true,
			message: "Review updated successfully",
			data: review,
		});
	} catch (error) {
		console.error("Update review error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to update review",
		});
	}
};

// Delete a review
export const deleteReview = async (req, res) => {
	try {
		const { id } = req.params;
		const userId = req.user._id;
		const isAdmin = req.user.role === "admin";

		const review = await Review.findById(id);

		if (!review) {
			return res.status(404).json({
				success: false,
				message: "Review not found",
			});
		}

		// Check if user owns the review or is admin
		if (review.user.toString() !== userId.toString() && !isAdmin) {
			return res.status(403).json({
				success: false,
				message: "You can only delete your own reviews",
			});
		}

		await Review.findByIdAndDelete(id);

		res.status(200).json({
			success: true,
			message: "Review deleted successfully",
		});
	} catch (error) {
		console.error("Delete review error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to delete review",
		});
	}
};

// Mark review as helpful
export const markReviewHelpful = async (req, res) => {
	try {
		const { id } = req.params;
		const userId = req.user._id;

		const review = await Review.findById(id);

		if (!review) {
			return res.status(404).json({
				success: false,
				message: "Review not found",
			});
		}

		// Check if user already marked as helpful
		const alreadyMarked = review.helpful.users.some(
			(user) => user.toString() === userId.toString()
		);

		if (alreadyMarked) {
			// Remove helpful mark
			review.helpful.users = review.helpful.users.filter(
				(user) => user.toString() !== userId.toString()
			);
			review.helpful.count = Math.max(0, review.helpful.count - 1);
		} else {
			// Add helpful mark
			review.helpful.users.push(userId);
			review.helpful.count += 1;
		}

		await review.save();

		res.status(200).json({
			success: true,
			message: alreadyMarked ? "Removed helpful mark" : "Marked as helpful",
			data: {
				helpfulCount: review.helpful.count,
				isHelpful: !alreadyMarked,
			},
		});
	} catch (error) {
		console.error("Mark review helpful error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to update helpful status",
		});
	}
};

// Get all reviews (Admin)
export const getAllReviews = async (req, res) => {
	try {
		const { page = 1, limit = 20, status, rating } = req.query;
		const skip = (page - 1) * limit;

		const filter = {};

		if (status === "pending") {
			filter.isApproved = false;
		} else if (status === "approved") {
			filter.isApproved = true;
		}

		if (rating) {
			filter.rating = parseInt(rating);
		}

		const reviews = await Review.find(filter)
			.populate({
				path: "user",
				select: "name email",
			})
			.populate({
				path: "product",
				select: "name image price",
			})
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(parseInt(limit));

		const total = await Review.countDocuments(filter);

		res.status(200).json({
			success: true,
			data: {
				reviews,
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total,
					pages: Math.ceil(total / limit),
				},
			},
		});
	} catch (error) {
		console.error("Get all reviews error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to fetch reviews",
		});
	}
};

// Approve/reject review (Admin)
export const moderateReview = async (req, res) => {
	try {
		const { id } = req.params;
		const { isApproved } = req.body;

		const review = await Review.findByIdAndUpdate(
			id,
			{ isApproved },
			{ new: true }
		)
			.populate({
				path: "user",
				select: "name email",
			})
			.populate({
				path: "product",
				select: "name image",
			});

		if (!review) {
			return res.status(404).json({
				success: false,
				message: "Review not found",
			});
		}

		// Update product rating
		await Review.updateProductRating(review.product._id);

		res.status(200).json({
			success: true,
			message: `Review ${isApproved ? "approved" : "rejected"} successfully`,
			data: review,
		});
	} catch (error) {
		console.error("Moderate review error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to moderate review",
		});
	}
};

// Add admin response to review
export const addAdminResponse = async (req, res) => {
	try {
		const { id } = req.params;
		const { comment } = req.body;
		const adminId = req.user._id;

		const review = await Review.findByIdAndUpdate(
			id,
			{
				adminResponse: {
					comment,
					respondedAt: new Date(),
					respondedBy: adminId,
				},
			},
			{ new: true }
		)
			.populate({
				path: "user",
				select: "name email",
			})
			.populate({
				path: "adminResponse.respondedBy",
				select: "name",
			});

		if (!review) {
			return res.status(404).json({
				success: false,
				message: "Review not found",
			});
		}

		res.status(200).json({
			success: true,
			message: "Admin response added successfully",
			data: review,
		});
	} catch (error) {
		console.error("Add admin response error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to add admin response",
		});
	}
};

// Get user's all reviews
export const getUserReviews = async (req, res) => {
	try {
		const userId = req.user._id;
		const { page = 1, limit = 10 } = req.query;
		const skip = (page - 1) * limit;

		const reviews = await Review.find({ user: userId })
			.populate({
				path: "product",
				select: "name image price category",
			})
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(parseInt(limit));

		const total = await Review.countDocuments({ user: userId });

		res.status(200).json({
			success: true,
			data: {
				reviews,
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total,
					pages: Math.ceil(total / limit),
				},
			},
		});
	} catch (error) {
		console.error("Get user reviews error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to fetch reviews",
		});
	}
};
