import { createContext, useEffect, useState } from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
	const [cartItems, setCartItems] = useState([]);
	const [cartCount, setCartCount] = useState(0);
	const [cartTotal, setCartTotal] = useState(0);

	// Load cart from localStorage on mount
	useEffect(() => {
		const savedCart = localStorage.getItem("cart");
		if (savedCart) {
			try {
				const parsedCart = JSON.parse(savedCart);
				setCartItems(parsedCart);
			} catch (error) {
				console.error("Error parsing cart from localStorage:", error);
			}
		}
	}, []);

	// Update localStorage and totals when cart changes
	useEffect(() => {
		localStorage.setItem("cart", JSON.stringify(cartItems));
		
		const count = cartItems.reduce((total, item) => total + item.quantity, 0);
		const total = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
		setCartCount(count);
		setCartTotal(total);
	}, [cartItems]);

	const addToCart = (product, quantity = 1) => {
		setCartItems(prevItems => {
			const existingItem = prevItems.find(item => item._id === product._id);
			
			if (existingItem) {
				return prevItems.map(item =>
					item._id === product._id
						? { ...item, quantity: item.quantity + quantity }
						: item
				);
			} else {
				return [...prevItems, { ...product, quantity }];
			}
		});
		
		return { success: true, message: "Item added to cart" };
	};

	const removeFromCart = (productId) => {
		setCartItems(prevItems => prevItems.filter(item => item._id !== productId));
		return { success: true, message: "Item removed from cart" };
	};

	const updateQuantity = (productId, quantity) => {
		if (quantity <= 0) {
			return removeFromCart(productId);
		}

		setCartItems(prevItems =>
			prevItems.map(item =>
				item._id === productId
					? { ...item, quantity }
					: item
			)
		);
		
		return { success: true, message: "Quantity updated" };
	};

	const clearCart = () => {
		setCartItems([]);
		return { success: true, message: "Cart cleared" };
	};

	const getCartItem = (productId) => {
		return cartItems.find(item => item._id === productId);
	};

	const getItemQuantity = (productId) => {
		const item = cartItems.find(item => item._id === productId);
		return item ? item.quantity : 0;
	};

	const getTotalQuantity = () => {
		return cartItems.reduce((total, item) => total + item.quantity, 0);
	};

	const value = {
		cartItems,
		cartCount,
		cartTotal,
		addToCart,
		removeFromCart,
		updateQuantity,
		clearCart,
		getCartItem,
		getItemQuantity,
		getTotalQuantity,
	};

	return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
