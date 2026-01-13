import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, "Name is required"],
			trim: true,
		},
		email: {
			type: String,
			required: [true, "Email is required"],
			unique: true,
			lowercase: true,
			trim: true,
		},
		password: {
			type: String,
			required: [true, "Password is required"],
			minlength: [6, "Password must be at least 6 characters"],
			select: false, // Don't return password by default
		},
		role: {
			type: String,
			enum: ["user", "admin"],
			default: "user",
		},
		address: {
			street: String,
			city: String,
			state: String,
			zipCode: String,
			country: String,
		},
		phone: {
			type: String,
			trim: true,
		},
		isActive: {
			type: Boolean,
			default: true,
		},
		resetPasswordOTP: {
			type: String,
			select: false, // Don't return OTP by default
		},
		resetPasswordExpires: {
			type: Date,
			select: false,
		},
		resetPasswordAttempts: {
			type: Number,
			default: 0,
		},
		lastPasswordResetRequest: {
			type: Date,
		},
		loyaltyPoints: {
			type: Number,
			default: 0,
		},
		totalSpent: {
			type: Number,
			default: 0,
		},
		spinHistory: [
			{
				spinDate: {
					type: Date,
					default: Date.now,
				},
				prizeWon: {
					name: String,
					icon: String,
					discount: Number,
					discountType: String, // 'percentage' or 'flat'
				},
				pointsUsed: {
					type: Number,
					default: 100, // 100 points per spin
				},
				redeemed: {
					type: Boolean,
					default: false,
				},
				redeemedDate: Date,
			},
		],
		purchaseHistory: [
			{
				orderId: {
					type: mongoose.Schema.Types.ObjectId,
					ref: "Order",
				},
				amount: Number,
				pointsEarned: Number,
				purchaseDate: {
					type: Date,
					default: Date.now,
				},
			},
		],
		wishlist: [
			{
				product: {
					type: mongoose.Schema.Types.ObjectId,
					ref: "Product",
					required: true,
				},
				addedAt: {
					type: Date,
					default: Date.now,
				},
			},
		],
	},
	{
		timestamps: true,
	}
);

// Hash password before saving
userSchema.pre("save", async function (next) {
	// Only hash the password if it has been modified (or is new)
	if (!this.isModified("password")) return next();

	try {
		// Hash password with cost of 12
		const hashedPassword = await bcrypt.hash(this.password, 12);
		this.password = hashedPassword;
		next();
	} catch (error) {
		next(error);
	}
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
	return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
	const userObject = this.toObject();
	delete userObject.password;
	delete userObject.resetPasswordOTP;
	delete userObject.resetPasswordExpires;
	return userObject;
};

// Method to generate OTP
userSchema.methods.generatePasswordResetOTP = function () {
	// Generate 6-digit OTP
	const otp = Math.floor(100000 + Math.random() * 900000).toString();
	
	// Hash OTP before storing
	this.resetPasswordOTP = crypto.createHash('sha256').update(otp).digest('hex');
	
	// Set expiration to 3 minutes from now
	this.resetPasswordExpires = Date.now() + 3 * 60 * 1000; // 3 minutes
	
	// Reset attempts counter
	this.resetPasswordAttempts = 0;
	
	// Track when request was made
	this.lastPasswordResetRequest = Date.now();
	
	return otp; // Return plain OTP to send via email
};

// Method to verify OTP
userSchema.methods.verifyPasswordResetOTP = function (otp) {
	// Check if OTP exists
	if (!this.resetPasswordOTP || !this.resetPasswordExpires) {
		return { valid: false, message: "No OTP found. Please request a new one." };
	}
	
	// Check if OTP has expired
	if (Date.now() > this.resetPasswordExpires) {
		return { valid: false, message: "OTP has expired. Please request a new one." };
	}
	
	// Check if too many attempts
	if (this.resetPasswordAttempts >= 5) {
		return { valid: false, message: "Too many failed attempts. Please request a new OTP." };
	}
	
	// Hash the provided OTP and compare
	const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');
	
	if (hashedOTP === this.resetPasswordOTP) {
		return { valid: true, message: "OTP verified successfully." };
	} else {
		// Increment failed attempts
		this.resetPasswordAttempts += 1;
		return { 
			valid: false, 
			message: `Invalid OTP. ${5 - this.resetPasswordAttempts} attempts remaining.` 
		};
	}
};

// Method to clear OTP data
userSchema.methods.clearPasswordResetOTP = function () {
	this.resetPasswordOTP = undefined;
	this.resetPasswordExpires = undefined;
	this.resetPasswordAttempts = 0;
};

const User = mongoose.model("User", userSchema);

export default User;
