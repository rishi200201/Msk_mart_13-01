import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		items: [
			{
				product: {
					type: mongoose.Schema.Types.ObjectId,
					ref: "Product",
					required: true,
				},
				quantity: {
					type: Number,
					required: true,
					min: 1,
				},
				price: {
					type: Number,
					required: true,
				},
			},
		],
		totalAmount: {
			type: Number,
			required: true,
		},
		status: {
			type: String,
			enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
			default: "pending",
		},
		shippingAddress: {
			street: {
				type: String,
				required: true,
			},
			city: {
				type: String,
				required: true,
			},
			state: {
				type: String,
				required: true,
			},
			zipCode: {
				type: String,
				required: true,
			},
			country: {
				type: String,
				required: true,
			},
		},
		paymentMethod: {
			type: String,
			enum: ["google_pay", "credit_card", "debit_card", "paypal", "cash_on_delivery"],
			default: "google_pay",
		},
		paymentStatus: {
			type: String,
			enum: ["pending", "completed", "failed", "refunded"],
			default: "pending",
		},
		contactInfo: {
			email: {
				type: String,
				required: true,
			},
			phone: {
				type: String,
			},
		},
		orderNotes: {
			type: String,
		},
		deliveryType: {
			type: String,
			enum: ["self", "home"],
			default: "self",
			required: true,
		},
		pickupTimeSlot: {
			type: String,
			// Required only if deliveryType is "self"
		},
		deliveryDistance: {
			type: Number,
			default: 0,
			// Distance in km, required if deliveryType is "home"
		},
		deliveryCharge: {
			type: Number,
			default: 0,
			// Calculated based on distance: 3km free, ₹15/km after
		},
		subtotal: {
			type: Number,
			required: true,
		},
		tax: {
			type: Number,
			required: true,
			default: 0,
		},
		shipping: {
			type: Number,
			default: 0,
		},
		paymentData: {
		type: mongoose.Schema.Types.Mixed, // Store UPI payment data
		upiId: String,
		transactionId: String,
		paymentTimestamp: Date,
		verificationStatus: {
			type: String,
			enum: ["pending", "verified", "failed"],
			default: "pending",
		},
		verificationAttempts: {
			type: Number,
			default: 0,
		},
		lastVerificationAttempt: Date,
	},
	orderDate: {
		type: Date,
		default: Date.now,
	},
	deliveryDate: {
		type: Date,
	},
	paymentVerifiedAt: {
		type: Date,
	},
	pointsClaimed: {
		type: Boolean,
		default: false,
	},
	pointsClaimedAt: {
		type: Date,
	},
	},
	{
		timestamps: true,
	}
);

// Calculate totals before saving
orderSchema.pre("save", function (next) {
	this.subtotal = this.items.reduce((total, item) => {
		return total + item.quantity * item.price;
	}, 0);
	
	// Add delivery charge to shipping
	this.shipping = this.deliveryCharge || 0;
	
	// Calculate total including tax and shipping
	this.totalAmount = this.subtotal + this.tax + this.shipping;
	next();
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
