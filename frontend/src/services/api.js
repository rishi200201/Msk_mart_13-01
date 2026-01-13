import axios from "axios";

// Create axios instance with default config
const apiClient = axios.create({
	baseURL: "/api",
	withCredentials: true,
	headers: {
		"Content-Type": "application/json",
	},
	timeout: 10000, // 10 seconds
});

// Request interceptor
apiClient.interceptors.request.use(
	(config) => {
		// Add auth token to requests if available
		const token = localStorage.getItem('token');
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Response interceptor
apiClient.interceptors.response.use(
	(response) => {
		return response;
	},
	(error) => {
		// Handle common errors
		if (error.response) {
			// Server responded with error status
			const { status, data } = error.response;
			
			if (status === 401) {
				// Unauthorized - could redirect to login
				console.error("Unauthorized access");
			} else if (status === 403) {
				// Forbidden
				console.error("Access forbidden");
			} else if (status === 404) {
				// Not found
				console.error("Resource not found");
			} else if (status >= 500) {
				// Server error
				console.error("Server error:", data.message);
			}
		} else if (error.request) {
			// Request made but no response
			console.error("No response from server");
		} else {
			// Something else happened
			console.error("Error:", error.message);
		}
		
		return Promise.reject(error);
	}
);

// API service methods
export const api = {
	// Products
	products: {
		getAll: (params) => apiClient.get("/products", { params }),
		getById: (id) => apiClient.get(`/products/${id}`),
		create: (data) => apiClient.post("/products", data),
		update: (id, data) => apiClient.put(`/products/${id}`, data),
		delete: (id) => apiClient.delete(`/products/${id}`),
	},

	// Authentication
	auth: {
		signup: (data) => apiClient.post("/auth/signup", data),
		login: (data) => apiClient.post("/auth/login", data),
		logout: () => apiClient.post("/auth/logout"),
		getMe: () => apiClient.get("/auth/me"),
		updateProfile: (data) => apiClient.put("/auth/profile", data),
		forgotPassword: (data) => apiClient.post("/auth/forgot-password", data),
		verifyOTP: (data) => apiClient.post("/auth/verify-otp", data),
		resetPassword: (data) => apiClient.post("/auth/reset-password", data),
	},

	// Orders
	orders: {
		create: (data) => apiClient.post("/orders", data),
		verifyPayment: (orderId, data) => apiClient.post(`/orders/${orderId}/verify-payment`, data),
		claimPoints: (orderId) => apiClient.post(`/orders/${orderId}/claim-points`),
		cancelOrder: (orderId) => apiClient.post(`/orders/${orderId}/cancel`),
		getUserOrders: (params) => apiClient.get("/orders/my-orders", { params }),
		getById: (id) => apiClient.get(`/orders/${id}`),
		getAll: (params) => apiClient.get("/orders/admin/all", { params }), // Admin only
		updateStatus: (id, status) => apiClient.put(`/orders/${id}/status`, { status }), // Admin only
	},

	// WhatsApp
	whatsapp: {
		sendReceipt: (formData) => apiClient.post("/whatsapp/send-receipt", formData, {
			headers: {
				"Content-Type": "multipart/form-data",
			},
		}),
	},

	// Dashboard (Admin only)
	dashboard: {
		getStats: () => apiClient.get("/dashboard/stats"),
		getUserActivity: (params) => apiClient.get("/dashboard/users", { params }),
	},

	// Reviews
	reviews: {
		// Public - Get reviews for a product
		getProductReviews: (productId, params) => apiClient.get(`/reviews/product/${productId}`, { params }),
		
		// Authenticated - User reviews
		create: (data) => apiClient.post("/reviews", data),
		getUserReviews: (params) => apiClient.get("/reviews/my-reviews", { params }),
		getUserReviewForProduct: (productId) => apiClient.get(`/reviews/product/${productId}/my-review`),
		canUserReview: (productId) => apiClient.get(`/reviews/product/${productId}/can-review`),
		update: (reviewId, data) => apiClient.put(`/reviews/${reviewId}`, data),
		delete: (reviewId) => apiClient.delete(`/reviews/${reviewId}`),
		markHelpful: (reviewId) => apiClient.post(`/reviews/${reviewId}/helpful`),
		
		// Admin - Moderation
		getAll: (params) => apiClient.get("/reviews/admin/all", { params }),
		moderate: (reviewId, isApproved) => apiClient.put(`/reviews/${reviewId}/moderate`, { isApproved }),
		addAdminResponse: (reviewId, comment) => apiClient.post(`/reviews/${reviewId}/admin-response`, { comment }),
	},

	// Chatbot
	chatbot: {
		sendMessage: (data) => apiClient.post("/chatbot/message", data),
		getHistory: (sessionId) => apiClient.get(`/chatbot/history/${sessionId}`),
		clearHistory: (sessionId) => apiClient.delete(`/chatbot/history/${sessionId}`),
		rateChat: (sessionId, data) => apiClient.post(`/chatbot/rate/${sessionId}`, data),
		getAnalytics: () => apiClient.get("/chatbot/analytics"), // Admin only
	},

	// Loyalty
	loyalty: {
		getDetails: () => apiClient.get("/loyalty/details"),
		spin: () => apiClient.post("/loyalty/spin"),
		getPrizes: () => apiClient.get("/loyalty/prizes"),
		redeemPrize: (spinId) => apiClient.post("/loyalty/redeem", { spinId }),
		getUnredeemedPrizes: () => apiClient.get("/loyalty/unredeemed"),
		getStats: () => apiClient.get("/loyalty/stats"), // Admin only
	},

	// Wishlist
	wishlist: {
		get: () => apiClient.get("/wishlist"),
		add: (productId) => apiClient.post("/wishlist/add", { productId }),
		remove: (productId) => apiClient.delete(`/wishlist/remove/${productId}`),
		checkStatus: (productId) => apiClient.get(`/wishlist/check/${productId}`),
		clear: () => apiClient.delete("/wishlist/clear"),
		moveToCart: (productId) => apiClient.post("/wishlist/move-to-cart", { productId }),
	},

	// Notifications
	notifications: {
		getAll: (params) => apiClient.get("/notifications", { params }),
		getUnreadCount: () => apiClient.get("/notifications/unread-count"),
		markAsRead: (notificationId) => apiClient.put(`/notifications/${notificationId}/read`),
		markAllAsRead: () => apiClient.put("/notifications/mark-all-read"),
		delete: (notificationId) => apiClient.delete(`/notifications/${notificationId}`),
		clearAllRead: () => apiClient.delete("/notifications/read/clear"),
		// Admin only
		send: (data) => apiClient.post("/notifications/send", data),
		broadcast: (data) => apiClient.post("/notifications/broadcast", data),
	},

	// Health check
	health: () => apiClient.get("/health"),
};

export default apiClient;
