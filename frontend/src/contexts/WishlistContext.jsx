import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const WishlistContext = createContext();

export const useWishlist = () => {
	const context = useContext(WishlistContext);
	if (!context) {
		throw new Error("useWishlist must be used within WishlistProvider");
	}
	return context;
};

export const WishlistProvider = ({ children }) => {
	const [wishlistItems, setWishlistItems] = useState([]);
	const [wishlistCount, setWishlistCount] = useState(0);
	const [loading, setLoading] = useState(false);
	const { isAuthenticated } = useAuth();

	// Load wishlist when user logs in
	useEffect(() => {
		if (isAuthenticated) {
			loadWishlist();
		} else {
			// Clear wishlist when user logs out
			setWishlistItems([]);
			setWishlistCount(0);
		}
	}, [isAuthenticated]);

	const loadWishlist = async () => {
		if (!isAuthenticated) return;
		
		setLoading(true);
		try {
			const response = await api.wishlist.get();
			if (response.data.success) {
				setWishlistItems(response.data.data.wishlist);
				setWishlistCount(response.data.data.count);
			}
		} catch (error) {
			console.error("Failed to load wishlist:", error);
		} finally {
			setLoading(false);
		}
	};

	const addToWishlist = async (productId) => {
		if (!isAuthenticated) {
			return { success: false, message: "Please login to add items to wishlist" };
		}

		try {
			const response = await api.wishlist.add(productId);
			if (response.data.success) {
				// Add to local state
				setWishlistItems(prev => [...prev, response.data.data.wishlistItem]);
				setWishlistCount(prev => prev + 1);
				return { success: true, message: "Added to wishlist" };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Failed to add to wishlist";
			return { success: false, message };
		}
	};

	const removeFromWishlist = async (productId) => {
		if (!isAuthenticated) {
			return { success: false, message: "Please login first" };
		}

		try {
			const response = await api.wishlist.remove(productId);
			if (response.data.success) {
				// Remove from local state
				setWishlistItems(prev => 
					prev.filter(item => item.product._id !== productId)
				);
				setWishlistCount(prev => prev - 1);
				return { success: true, message: "Removed from wishlist" };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Failed to remove from wishlist";
			return { success: false, message };
		}
	};

	const isInWishlist = (productId) => {
		return wishlistItems.some(item => item.product._id === productId);
	};

	const toggleWishlist = async (product) => {
		if (isInWishlist(product._id)) {
			return await removeFromWishlist(product._id);
		} else {
			return await addToWishlist(product._id);
		}
	};

	const clearWishlist = async () => {
		if (!isAuthenticated) {
			return { success: false, message: "Please login first" };
		}

		try {
			const response = await api.wishlist.clear();
			if (response.data.success) {
				setWishlistItems([]);
				setWishlistCount(0);
				return { success: true, message: "Wishlist cleared" };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Failed to clear wishlist";
			return { success: false, message };
		}
	};

	const moveToCart = async (productId, addToCartFunction) => {
		if (!isAuthenticated) {
			return { success: false, message: "Please login first" };
		}

		try {
			const response = await api.wishlist.moveToCart(productId);
			if (response.data.success) {
				// Remove from wishlist
				setWishlistItems(prev => 
					prev.filter(item => item.product._id !== productId)
				);
				setWishlistCount(prev => prev - 1);
				
				// Add to cart (if cart function is provided)
				if (addToCartFunction && response.data.data.product) {
					const cartResult = addToCartFunction(response.data.data.product, 1);
					return { 
						success: true, 
						message: cartResult.success ? "Moved to cart" : "Removed from wishlist, please add to cart manually" 
					};
				}
				
				return { success: true, message: "Moved from wishlist" };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Failed to move to cart";
			return { success: false, message };
		}
	};

	const value = {
		wishlistItems,
		wishlistCount,
		loading,
		addToWishlist,
		removeFromWishlist,
		isInWishlist,
		toggleWishlist,
		clearWishlist,
		moveToCart,
		loadWishlist,
	};

	return (
		<WishlistContext.Provider value={value}>
			{children}
		</WishlistContext.Provider>
	);
};