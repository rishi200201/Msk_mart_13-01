import { body, param, query, validationResult } from "express-validator";

// Middleware to check validation results
export const validate = (req, res, next) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		return res.status(400).json({
			success: false,
			message: "Validation failed",
			errors: errors.array().map(err => ({
				field: err.path,
				message: err.msg
			}))
		});
	}
	next();
};

// Product validation rules
export const validateProduct = [
	body("name")
		.trim()
		.notEmpty().withMessage("Product name is required")
		.isLength({ min: 3, max: 100 }).withMessage("Product name must be between 3 and 100 characters"),
	body("description")
		.trim()
		.notEmpty().withMessage("Product description is required")
		.isLength({ min: 10, max: 1000 }).withMessage("Description must be between 10 and 1000 characters"),
	body("price")
		.notEmpty().withMessage("Price is required")
		.isFloat({ min: 0 }).withMessage("Price must be a positive number"),
	body("image")
		.trim()
		.notEmpty().withMessage("Product image URL is required"),
	body("category")
		.notEmpty().withMessage("Category is required")
		.isIn(["electronics", "clothing", "books", "home", "sports", "beauty", "toys", "food", "other"])
		.withMessage("Invalid category"),
	body("stock")
		.optional()
		.isInt({ min: 0 }).withMessage("Stock must be a non-negative integer"),
	validate
];

export const validateProductUpdate = [
	body("name")
		.optional()
		.trim()
		.isLength({ min: 3, max: 100 }).withMessage("Product name must be between 3 and 100 characters"),
	body("description")
		.optional()
		.trim()
		.isLength({ min: 10, max: 1000 }).withMessage("Description must be between 10 and 1000 characters"),
	body("price")
		.optional()
		.isFloat({ min: 0 }).withMessage("Price must be a positive number"),
	body("image")
		.optional()
		.trim(),
	body("category")
		.optional()
		.isIn(["electronics", "clothing", "books", "home", "sports", "beauty", "toys", "food", "other"])
		.withMessage("Invalid category"),
	body("stock")
		.optional()
		.isInt({ min: 0 }).withMessage("Stock must be a non-negative integer"),
	validate
];

// Auth validation rules
export const validateSignup = [
	body("name")
		.trim()
		.notEmpty().withMessage("Name is required")
		.isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
	body("email")
		.trim()
		.notEmpty().withMessage("Email is required")
		.isEmail().withMessage("Please provide a valid email address")
		.normalizeEmail(),
	body("password")
		.notEmpty().withMessage("Password is required")
		.isLength({ min: 6 }).withMessage("Password must be at least 6 characters long")
		.matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
		.withMessage("Password must contain at least one uppercase letter, one lowercase letter, and one number"),
	body("role")
		.optional()
		.isIn(["user", "admin"]).withMessage("Invalid role"),
	body("adminCode")
		.if(body("role").equals("admin"))
		.notEmpty().withMessage("Admin code is required for admin registration"),
	validate
];

export const validateLogin = [
	body("email")
		.trim()
		.notEmpty().withMessage("Email is required")
		.isEmail().withMessage("Please provide a valid email address")
		.normalizeEmail(),
	body("password")
		.notEmpty().withMessage("Password is required"),
	validate
];

export const validateProfileUpdate = [
	body("name")
		.optional()
		.trim()
		.isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
	body("phone")
		.optional()
		.trim()
		.isMobilePhone().withMessage("Please provide a valid phone number"),
	body("address.street")
		.optional()
		.trim()
		.isLength({ max: 100 }).withMessage("Street address is too long"),
	body("address.city")
		.optional()
		.trim()
		.isLength({ max: 50 }).withMessage("City name is too long"),
	body("address.state")
		.optional()
		.trim()
		.isLength({ max: 50 }).withMessage("State name is too long"),
	body("address.zipCode")
		.optional()
		.trim()
		.isPostalCode("any").withMessage("Please provide a valid postal code"),
	validate
];

// Order validation rules
export const validateOrder = [
	body("items")
		.isArray({ min: 1 }).withMessage("Order must contain at least one item"),
	body("items.*.product")
		.optional()
		.isMongoId().withMessage("Invalid product ID"),
	body("items.*._id")
		.optional()
		.isMongoId().withMessage("Invalid product ID"),
	body("items.*.quantity")
		.isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
	body("shippingAddress.street")
		.trim()
		.notEmpty().withMessage("Street address is required"),
	body("shippingAddress.city")
		.trim()
		.notEmpty().withMessage("City is required"),
	body("shippingAddress.state")
		.trim()
		.notEmpty().withMessage("State is required"),
	body("shippingAddress.zipCode")
		.trim()
		.notEmpty().withMessage("Zip code is required"),
	body("shippingAddress.country")
		.trim()
		.notEmpty().withMessage("Country is required"),
	body("contactInfo.email")
		.trim()
		.notEmpty().withMessage("Email is required")
		.isEmail().withMessage("Please provide a valid email address"),
	body("contactInfo.phone")
		.optional()
		.trim()
		.isMobilePhone().withMessage("Please provide a valid phone number"),
	body("paymentMethod")
		.optional()
		.isIn(["google_pay", "credit_card", "debit_card", "paypal", "cash_on_delivery"])
		.withMessage("Invalid payment method"),
	validate
];

export const validateOrderStatus = [
	body("status")
		.notEmpty().withMessage("Status is required")
		.isIn(["pending", "processing", "shipped", "delivered", "cancelled"])
		.withMessage("Invalid order status"),
	validate
];

// MongoDB ID validation
export const validateMongoId = [
	param("id")
		.isMongoId().withMessage("Invalid ID format"),
	validate
];

// MongoDB ProductId validation for routes that use :productId
export const validateProductId = [
	param("productId")
		.isMongoId().withMessage("Invalid product ID format"),
	validate
];

// Pagination validation
export const validatePagination = [
	query("page")
		.optional()
		.isInt({ min: 1 }).withMessage("Page must be a positive integer"),
	query("limit")
		.optional()
		.isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
	validate
];

// Review validation rules
export const validateReview = [
	body("productId")
		.notEmpty().withMessage("Product ID is required")
		.isMongoId().withMessage("Invalid product ID"),
	body("rating")
		.notEmpty().withMessage("Rating is required")
		.isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
	body("title")
		.trim()
		.notEmpty().withMessage("Review title is required")
		.isLength({ min: 5, max: 100 }).withMessage("Title must be between 5 and 100 characters"),
	body("comment")
		.trim()
		.notEmpty().withMessage("Review comment is required")
		.isLength({ min: 10, max: 1000 }).withMessage("Comment must be between 10 and 1000 characters"),
	body("images")
		.optional()
		.isArray().withMessage("Images must be an array")
		.custom((images) => images.length <= 5).withMessage("Maximum 5 images allowed"),
	validate
];

export const validateReviewUpdate = [
	body("rating")
		.optional()
		.isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
	body("title")
		.optional()
		.trim()
		.isLength({ min: 5, max: 100 }).withMessage("Title must be between 5 and 100 characters"),
	body("comment")
		.optional()
		.trim()
		.isLength({ min: 10, max: 1000 }).withMessage("Comment must be between 10 and 1000 characters"),
	body("images")
		.optional()
		.isArray().withMessage("Images must be an array")
		.custom((images) => images.length <= 5).withMessage("Maximum 5 images allowed"),
	validate
];
