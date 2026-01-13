import { verifyToken } from "../utils/jwt.js";
import User from "../models/user.model.js";

export const authenticate = async (req, res, next) => {
	try {
		const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ", "");

		if (!token) {
			return res.status(401).json({
				success: false,
				message: "Access denied. No token provided.",
			});
		}

		const decoded = verifyToken(token);
		const user = await User.findById(decoded.userId).select("-password");

		if (!user) {
			return res.status(401).json({
				success: false,
				message: "Invalid token. User not found.",
			});
		}

		if (!user.isActive) {
			return res.status(401).json({
				success: false,
				message: "Account is deactivated.",
			});
		}

		req.user = user;
		next();
	} catch (error) {
		res.status(401).json({
			success: false,
			message: "Invalid token.",
		});
	}
};

export const authorize = (...roles) => {
	return (req, res, next) => {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "Access denied. Please login first.",
			});
		}

		if (!roles.includes(req.user.role)) {
			return res.status(403).json({
				success: false,
				message: "Access denied. Insufficient permissions.",
			});
		}

		next();
	};
};

// Alias for authenticate
export const protect = authenticate;

// Middleware for admin-only routes
export const adminOnly = (req, res, next) => {
	if (!req.user) {
		return res.status(401).json({
			success: false,
			message: "Access denied. Please login first.",
		});
	}

	if (req.user.role !== "admin") {
		return res.status(403).json({
			success: false,
			message: "Access denied. Admin privileges required.",
		});
	}

	next();
};
