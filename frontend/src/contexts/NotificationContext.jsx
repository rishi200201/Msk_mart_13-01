import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "@chakra-ui/react";

const NotificationContext = createContext();

export const useNotifications = () => {
	const context = useContext(NotificationContext);
	if (!context) {
		throw new Error("useNotifications must be used within NotificationProvider");
	}
	return context;
};

export const NotificationProvider = ({ children }) => {
	const [notifications, setNotifications] = useState([]);
	const [unreadCount, setUnreadCount] = useState(0);
	const [loading, setLoading] = useState(false);
	const [socket, setSocket] = useState(null);
	const { isAuthenticated, user } = useAuth();
	const toast = useToast();

	// Define functions with useCallback to prevent unnecessary re-renders
	const loadNotifications = useCallback(async (page = 1, limit = 20) => {
		if (!isAuthenticated) return;
		
		setLoading(true);
		try {
			const response = await api.notifications.getAll({ page, limit });
			if (response.data.success) {
				if (page === 1) {
					setNotifications(response.data.data.notifications);
				} else {
					setNotifications(prev => [...prev, ...response.data.data.notifications]);
				}
			}
		} catch (error) {
			console.error("Failed to load notifications:", error);
		} finally {
			setLoading(false);
		}
	}, [isAuthenticated]);

	const loadUnreadCount = useCallback(async () => {
		if (!isAuthenticated) return;
		
		try {
			const response = await api.notifications.getUnreadCount();
			if (response.data.success) {
				setUnreadCount(response.data.data.count);
			}
		} catch (error) {
			console.error("Failed to load unread count:", error);
		}
	}, [isAuthenticated]);

	// Initialize Socket.io connection
	useEffect(() => {
		if (isAuthenticated && user) {
			const newSocket = io(import.meta.env.VITE_API_URL || "http://localhost:5000", {
				withCredentials: true,
			});

			newSocket.on("connect", () => {
				console.log("🔌 Connected to notification server");
				
				// Join user-specific room for targeted notifications
				newSocket.emit("join-user-room", user._id);
				
				// Join admin room if user is admin
				if (user.role === "admin") {
					newSocket.emit("join-admin-room");
				}
			});

			newSocket.on("new-notification", (notification) => {
				console.log("🔔 New notification received:", notification);
				
				// Add notification to local state
				setNotifications(prev => [notification, ...prev]);
				setUnreadCount(prev => prev + 1);

				// Show toast notification
				toast({
					title: notification.title,
					description: notification.message,
					status: getToastStatus(notification.type),
					duration: 5000,
					isClosable: true,
					position: "top-right",
					variant: "subtle",
				});

				// Play notification sound (optional)
				playNotificationSound(notification.priority);
			});

			newSocket.on("disconnect", () => {
				console.log("🔌 Disconnected from notification server");
			});

			setSocket(newSocket);

			// Load initial notifications
			loadNotifications();
			loadUnreadCount();

			return () => {
				newSocket.close();
				setSocket(null);
			};
		} else {
			// Clear notifications when user logs out
			if (socket) {
				socket.close();
				setSocket(null);
			}
			setNotifications([]);
			setUnreadCount(0);
		}
	}, [isAuthenticated, user, loadNotifications, loadUnreadCount, toast]);

	const markAsRead = async (notificationId) => {
		if (!isAuthenticated) return;
		
		try {
			const response = await api.notifications.markAsRead(notificationId);
			if (response.data.success) {
				// Update local state
				setNotifications(prev =>
					prev.map(notification =>
						notification.id === notificationId
							? { ...notification, isRead: true, readAt: new Date() }
							: notification
					)
				);
				setUnreadCount(prev => Math.max(0, prev - 1));
				return { success: true };
			}
		} catch (error) {
			console.error("Failed to mark notification as read:", error);
			return { success: false, message: "Failed to mark as read" };
		}
	};

	const markAllAsRead = async () => {
		if (!isAuthenticated) return;
		
		try {
			const response = await api.notifications.markAllAsRead();
			if (response.data.success) {
				// Update local state
				setNotifications(prev =>
					prev.map(notification => ({
						...notification,
						isRead: true,
						readAt: new Date()
					}))
				);
				setUnreadCount(0);
				return { success: true, message: "All notifications marked as read" };
			}
		} catch (error) {
			console.error("Failed to mark all notifications as read:", error);
			return { success: false, message: "Failed to mark all as read" };
		}
	};

	const deleteNotification = async (notificationId) => {
		if (!isAuthenticated) return;
		
		try {
			const response = await api.notifications.delete(notificationId);
			if (response.data.success) {
				// Remove from local state
				const deletedNotification = notifications.find(n => n.id === notificationId);
				setNotifications(prev => prev.filter(n => n.id !== notificationId));
				
				// Update unread count if deleted notification was unread
				if (deletedNotification && !deletedNotification.isRead) {
					setUnreadCount(prev => Math.max(0, prev - 1));
				}
				
				return { success: true, message: "Notification deleted" };
			}
		} catch (error) {
			console.error("Failed to delete notification:", error);
			return { success: false, message: "Failed to delete notification" };
		}
	};

	const clearAllRead = async () => {
		if (!isAuthenticated) return;
		
		try {
			const response = await api.notifications.clearAllRead();
			if (response.data.success) {
				// Remove read notifications from local state
				setNotifications(prev => prev.filter(n => !n.isRead));
				return { success: true, message: "All read notifications cleared" };
			}
		} catch (error) {
			console.error("Failed to clear read notifications:", error);
			return { success: false, message: "Failed to clear notifications" };
		}
	};

	// Utility functions
	const getToastStatus = (notificationType) => {
		switch (notificationType) {
			case "order_confirmed":
			case "payment_success":
			case "order_delivered":
			case "loyalty_points_earned":
				return "success";
			case "order_cancelled":
			case "payment_failed":
			case "stock_alert":
				return "warning";
			case "system_update":
			case "admin_message":
				return "info";
			default:
				return "info";
		}
	};

	const playNotificationSound = (priority) => {
		// Only play sound for high priority notifications to avoid being annoying
		if (priority === "high" || priority === "urgent") {
			try {
				// Create a simple beep sound
				const audioContext = new (window.AudioContext || window.webkitAudioContext)();
				const oscillator = audioContext.createOscillator();
				const gainNode = audioContext.createGain();
				
				oscillator.connect(gainNode);
				gainNode.connect(audioContext.destination);
				
				oscillator.frequency.value = 800;
				oscillator.type = "sine";
				
				gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
				gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
				
				oscillator.start(audioContext.currentTime);
				oscillator.stop(audioContext.currentTime + 0.5);
			} catch (error) {
				// Ignore audio errors - not critical
				console.warn("Could not play notification sound:", error);
			}
		}
	};

	const value = {
		notifications,
		unreadCount,
		loading,
		socket,
		loadNotifications,
		loadUnreadCount,
		markAsRead,
		markAllAsRead,
		deleteNotification,
		clearAllRead,
	};

	return (
		<NotificationContext.Provider value={value}>
			{children}
		</NotificationContext.Provider>
	);
};