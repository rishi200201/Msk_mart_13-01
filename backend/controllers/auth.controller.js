import User from "../models/user.model.js";
import { generateToken } from "../utils/jwt.js";
import { 
	sendWelcomeEmail, 
	sendForgotPasswordOTPEmail, 
	sendPasswordResetSuccessEmail 
} from "../utils/emailService.js";

// Register a new user
export const signup = async (req, res) => {
	try {
		const { name, email, password, role = "user" } = req.body;

		// Validate required fields
		if (!name || !email || !password) {
			return res.status(400).json({
				success: false,
				message: "Please provide name, email, and password",
			});
		}

		// Check if user already exists
		const existingUser = await User.findOne({ email });
		if (existingUser) {
			return res.status(400).json({
				success: false,
				message: "User already exists with this email",
			});
		}

		// Only allow admin creation with special admin code (for security)
		if (role === "admin") {
			const adminCode = req.body.adminCode;
			if (adminCode !== process.env.ADMIN_SECRET_CODE) {
				return res.status(403).json({
					success: false,
					message: "Invalid admin code",
				});
			}
		}

		// Create new user
		const user = new User({
			name,
			email,
			password,
			role: role === "admin" ? "admin" : "user",
		});

		await user.save();

		// Generate JWT token
		const token = generateToken(user._id);

		// Set cookie
		res.cookie("token", token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "strict",
			maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
		});

		// Send welcome email (non-blocking)
		sendWelcomeEmail(user.email, user.name).catch(err => {
			console.error("Failed to send welcome email:", err);
			// Don't fail the signup if email fails
		});

		res.status(201).json({
			success: true,
			message: "User created successfully",
			data: {
				user: user.toJSON(),
				token,
			},
		});
	} catch (error) {
		console.error("Signup error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Login user
export const login = async (req, res) => {
	try {
		const { email, password } = req.body;

		// Validate required fields
		if (!email || !password) {
			return res.status(400).json({
				success: false,
				message: "Please provide email and password",
			});
		}

		// Find user by email
		const user = await User.findOne({ email }).select("+password");
		if (!user) {
			return res.status(401).json({
				success: false,
				message: "Invalid email or password",
			});
		}

		// Check if user is active
		if (!user.isActive) {
			return res.status(401).json({
				success: false,
				message: "Account is deactivated",
			});
		}

		// Check password
		const isPasswordValid = await user.comparePassword(password);
		if (!isPasswordValid) {
			return res.status(401).json({
				success: false,
				message: "Invalid email or password",
			});
		}

		// Generate JWT token
		const token = generateToken(user._id);

		// Set cookie
		res.cookie("token", token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "strict",
			maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
		});

		res.status(200).json({
			success: true,
			message: "Login successful",
			data: {
				user: user.toJSON(),
				token,
			},
		});
	} catch (error) {
		console.error("Login error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Logout user
export const logout = async (req, res) => {
	try {
		res.clearCookie("token");
		res.status(200).json({
			success: true,
			message: "Logout successful",
		});
	} catch (error) {
		console.error("Logout error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Get current user
export const getMe = async (req, res) => {
	try {
		res.status(200).json({
			success: true,
			data: {
				user: req.user,
			},
		});
	} catch (error) {
		console.error("Get me error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Update user profile
export const updateProfile = async (req, res) => {
	try {
		const { name, phone, address } = req.body;
		const userId = req.user._id;

		const updatedUser = await User.findByIdAndUpdate(
			userId,
			{
				...(name && { name }),
				...(phone && { phone }),
				...(address && { address }),
			},
			{ new: true, runValidators: true }
		);

		res.status(200).json({
			success: true,
			message: "Profile updated successfully",
			data: {
				user: updatedUser,
			},
		});
	} catch (error) {
		console.error("Update profile error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Forgot password - Generate and send OTP
export const forgotPassword = async (req, res) => {
	try {
		const { email } = req.body;

		// Validate email
		if (!email) {
			return res.status(400).json({
				success: false,
				message: "Please provide your email address",
			});
		}

		// Find user by email
		const user = await User.findOne({ email }).select("+resetPasswordOTP +resetPasswordExpires");
		
		if (!user) {
			// Don't reveal if user exists or not for security
			return res.status(200).json({
				success: true,
				message: "If an account exists with this email, you will receive a password reset OTP.",
			});
		}

		// Check if user is active
		if (!user.isActive) {
			return res.status(401).json({
				success: false,
				message: "Account is deactivated",
			});
		}

		// Rate limiting: Check if user requested OTP recently (prevent spam)
		if (user.lastPasswordResetRequest) {
			const timeSinceLastRequest = Date.now() - new Date(user.lastPasswordResetRequest).getTime();
			const cooldownPeriod = 60 * 1000; // 1 minute cooldown
			
			if (timeSinceLastRequest < cooldownPeriod) {
				const remainingTime = Math.ceil((cooldownPeriod - timeSinceLastRequest) / 1000);
				return res.status(429).json({
					success: false,
					message: `Please wait ${remainingTime} seconds before requesting another OTP.`,
				});
			}
		}

		// Generate OTP
		const otp = user.generatePasswordResetOTP();
		await user.save();

		// Send OTP email (non-blocking)
		sendForgotPasswordOTPEmail(user.email, user.name, otp, 3).catch(err => {
			console.error("Failed to send OTP email:", err);
		});

		res.status(200).json({
			success: true,
			message: "Password reset OTP has been sent to your email. Please check your inbox.",
			data: {
				email: user.email,
				expiresIn: "3 minutes",
			},
		});
	} catch (error) {
		console.error("Forgot password error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Verify OTP
export const verifyResetOTP = async (req, res) => {
	try {
		const { email, otp } = req.body;

		// Validate input
		if (!email || !otp) {
			return res.status(400).json({
				success: false,
				message: "Please provide email and OTP",
			});
		}

		// Find user
		const user = await User.findOne({ email }).select("+resetPasswordOTP +resetPasswordExpires");
		
		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Verify OTP
		const verification = user.verifyPasswordResetOTP(otp);
		
		if (!verification.valid) {
			// Save updated attempts count
			await user.save();
			
			return res.status(400).json({
				success: false,
				message: verification.message,
			});
		}

		// OTP is valid - mark as verified (don't clear yet, need it for password reset)
		await user.save();

		res.status(200).json({
			success: true,
			message: "OTP verified successfully. You can now reset your password.",
			data: {
				email: user.email,
				otpVerified: true,
			},
		});
	} catch (error) {
		console.error("Verify OTP error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Reset password with verified OTP
export const resetPassword = async (req, res) => {
	try {
		const { email, otp, newPassword } = req.body;

		// Validate input
		if (!email || !otp || !newPassword) {
			return res.status(400).json({
				success: false,
				message: "Please provide email, OTP, and new password",
			});
		}

		// Validate password strength
		if (newPassword.length < 6) {
			return res.status(400).json({
				success: false,
				message: "Password must be at least 6 characters long",
			});
		}

		// Find user
		const user = await User.findOne({ email }).select("+password +resetPasswordOTP +resetPasswordExpires");
		
		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Verify OTP one more time before resetting password
		const verification = user.verifyPasswordResetOTP(otp);
		
		if (!verification.valid) {
			await user.save();
			return res.status(400).json({
				success: false,
				message: verification.message,
			});
		}

		// Update password
		user.password = newPassword;
		
		// Clear OTP data
		user.clearPasswordResetOTP();
		
		await user.save();

		// Send password reset success email (non-blocking)
		sendPasswordResetSuccessEmail(user.email, user.name).catch(err => {
			console.error("Failed to send password reset success email:", err);
		});

		res.status(200).json({
			success: true,
			message: "Password reset successful. You can now log in with your new password.",
		});
	} catch (error) {
		console.error("Reset password error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};
