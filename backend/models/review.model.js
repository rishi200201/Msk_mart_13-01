import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
	{
		product: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Product",
			required: [true, "Product reference is required"],
			index: true,
		},
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: [true, "User reference is required"],
			index: true,
		},
		rating: {
			type: Number,
			required: [true, "Rating is required"],
			min: [1, "Rating must be at least 1"],
			max: [5, "Rating must not exceed 5"],
		},
		title: {
			type: String,
			required: [true, "Review title is required"],
			trim: true,
			maxlength: [100, "Title cannot exceed 100 characters"],
		},
		comment: {
			type: String,
			required: [true, "Review comment is required"],
			trim: true,
			minlength: [10, "Comment must be at least 10 characters"],
			maxlength: [1000, "Comment cannot exceed 1000 characters"],
		},
		images: [
			{
				type: String,
			},
		],
		verifiedPurchase: {
			type: Boolean,
			default: false,
		},
		helpful: {
			count: {
				type: Number,
				default: 0,
			},
			users: [
				{
					type: mongoose.Schema.Types.ObjectId,
					ref: "User",
				},
			],
		},
		isApproved: {
			type: Boolean,
			default: true, // Auto-approve for now, can be changed to false for manual approval
		},
		adminResponse: {
			comment: String,
			respondedAt: Date,
			respondedBy: {
				type: mongoose.Schema.Types.ObjectId,
				ref: "User",
			},
		},
	},
	{
		timestamps: true,
	}
);

// Compound index to ensure one review per user per product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// Index for sorting by helpful count
reviewSchema.index({ "helpful.count": -1 });

// Index for filtering by rating
reviewSchema.index({ rating: 1 });

// Static method to calculate average rating for a product
reviewSchema.statics.calculateAverageRating = async function (productId) {
	const stats = await this.aggregate([
		{
			$match: { 
				product: new mongoose.Types.ObjectId(productId), 
				isApproved: true 
			},
		},
		{
			$group: {
				_id: "$product",
				averageRating: { $avg: "$rating" },
				count: { $sum: 1 },
			},
		},
	]);

	if (stats.length > 0) {
		return {
			average: Math.round(stats[0].averageRating * 10) / 10, // Round to 1 decimal
			count: stats[0].count,
		};
	}

	return {
		average: 0,
		count: 0,
	};
};

// Method to check if user found review helpful
reviewSchema.methods.isHelpfulByUser = function (userId) {
	return this.helpful.users.some((user) => user.toString() === userId.toString());
};

// Pre-save middleware to check verified purchase
reviewSchema.pre("save", async function (next) {
	if (this.isNew) {
		// Check if user has purchased this product
		const Order = mongoose.model("Order");
		const hasPurchased = await Order.exists({
			user: this.user,
			"items.product": this.product,
			paymentStatus: "completed",
		});

		this.verifiedPurchase = !!hasPurchased;
	}
	next();
});

// Post-save middleware to update product rating
reviewSchema.post("save", async function () {
	await this.constructor.updateProductRating(this.product);
});

// Post-remove middleware to update product rating
reviewSchema.post("remove", async function () {
	await this.constructor.updateProductRating(this.product);
});

// Post-delete middleware (for deleteOne, deleteMany)
reviewSchema.post("findOneAndDelete", async function (doc) {
	if (doc) {
		await doc.constructor.updateProductRating(doc.product);
	}
});

// Static method to update product rating
reviewSchema.statics.updateProductRating = async function (productId) {
	const Product = mongoose.model("Product");
	const ratingStats = await this.calculateAverageRating(productId);

	await Product.findByIdAndUpdate(productId, {
		"ratings.average": ratingStats.average,
		"ratings.count": ratingStats.count,
	});
};

const Review = mongoose.model("Review", reviewSchema);

export default Review;
