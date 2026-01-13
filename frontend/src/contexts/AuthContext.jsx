import { createContext, useEffect, useState } from "react";
import { api } from "../services/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const [isAuthenticated, setIsAuthenticated] = useState(false);

	// Check if user is authenticated on mount
	useEffect(() => {
		checkAuth();
	}, []);

	const checkAuth = async () => {
		try {
			const response = await api.auth.getMe();
			if (response.data.success) {
				setUser(response.data.data.user);
				setIsAuthenticated(true);
			}
		} catch (error) {
			setUser(null);
			setIsAuthenticated(false);
		} finally {
			setLoading(false);
		}
	};

	const login = async (email, password) => {
		try {
			const response = await api.auth.login({ email, password });
			if (response.data.success) {
				setUser(response.data.data.user);
				setIsAuthenticated(true);
				// Store token in localStorage for API requests
				if (response.data.data.token) {
					localStorage.setItem("token", response.data.data.token);
				}
				return { success: true, message: response.data.message };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Login failed";
			return { success: false, message };
		}
	};

	const signup = async (userData) => {
		try {
			const response = await api.auth.signup(userData);
			if (response.data.success) {
				setUser(response.data.data.user);
				setIsAuthenticated(true);
				// Store token in localStorage for API requests
				if (response.data.data.token) {
					localStorage.setItem("token", response.data.data.token);
				}
				return { success: true, message: response.data.message };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Signup failed";
			return { success: false, message };
		}
	};

	const logout = async () => {
		try {
			// Clear chat session before logging out
			const chatSessionId = localStorage.getItem("chatSessionId");
			if (chatSessionId) {
				try {
					await api.chatbot.clearHistory(chatSessionId);
				} catch (chatError) {
					console.error("Failed to clear chat on logout:", chatError);
				}
				// Remove chat session from localStorage
				localStorage.removeItem("chatSessionId");
			}

			await api.auth.logout();
			setUser(null);
			setIsAuthenticated(false);
			// Remove token from localStorage
			localStorage.removeItem("token");
			return { success: true, message: "Logged out successfully" };
		} catch (error) {
			const message = error.response?.data?.message || "Logout failed";
			return { success: false, message };
		}
	};

	const updateProfile = async (profileData) => {
		try {
			const response = await api.auth.updateProfile(profileData);
			if (response.data.success) {
				setUser(response.data.data.user);
				return { success: true, message: response.data.message };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Profile update failed";
			return { success: false, message };
		}
	};

	const value = {
		user,
		loading,
		isAuthenticated,
		login,
		signup,
		logout,
		updateProfile,
		checkAuth,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
