import {
	Box,
	IconButton,
	Circle,
	Popover,
	PopoverTrigger,
	PopoverContent,
	PopoverHeader,
	PopoverBody,
	PopoverFooter,
	VStack,
	HStack,
	Text,
	Button,
	Badge,
	Divider,
	Tooltip,
	Flex,
	Icon,
	Skeleton,
	Center,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { 
	FiBell, 
	FiCheck, 
	FiCheckCircle, 
	FiTrash2, 
	FiPackage,
	FiCreditCard,
	FiGift,
	FiAlertTriangle,
	FiInfo
} from "react-icons/fi";
import { useNotifications } from "../contexts/NotificationContext";
import { useAuth } from "../hooks/useAuth";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const MotionBox = motion(Box);

const NotificationBell = () => {
	const { notifications, unreadCount, loading, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
	const { user } = useAuth();
	const navigate = useNavigate();
	const [isOpen, setIsOpen] = useState(false);

	if (!user) return null;

	const getNotificationIcon = (type) => {
		switch (type) {
			case "order_placed":
			case "order_confirmed":
			case "order_shipped":
			case "order_delivered":
				return FiPackage;
			case "payment_success":
			case "payment_failed":
				return FiCreditCard;
			case "loyalty_points_earned":
			case "spin_available":
				return FiGift;
			case "stock_alert":
			case "wishlist_back_in_stock":
				return FiAlertTriangle;
			case "admin_message":
				return FiInfo;
			default:
				return FiBell;
		}
	};

	const getNotificationColor = (type, isRead) => {
		if (isRead) return "gray.500";
		
		switch (type) {
			case "order_confirmed":
			case "payment_success":
			case "order_delivered":
			case "loyalty_points_earned":
				return "green.500";
			case "order_cancelled":
			case "payment_failed":
				return "red.500";
			case "stock_alert":
			case "wishlist_back_in_stock":
				return "orange.500";
			case "admin_message":
				return "blue.500";
			default:
				return "purple.500";
		}
	};

	const handleNotificationClick = async (notification) => {
		// Mark as read if not already read
		if (!notification.isRead) {
			await markAsRead(notification.id);
		}

		// Navigate to action URL if available
		if (notification.actionUrl) {
			navigate(notification.actionUrl);
			setIsOpen(false);
		}
	};

	const handleMarkAllAsRead = async () => {
		await markAllAsRead();
	};

	const handleDeleteNotification = async (notificationId, event) => {
		event.stopPropagation();
		await deleteNotification(notificationId);
	};

	const formatTimeAgo = (timestamp) => {
		const now = new Date();
		const diff = now - new Date(timestamp);
		const minutes = Math.floor(diff / 60000);
		const hours = Math.floor(diff / 3600000);
		const days = Math.floor(diff / 86400000);
		
		if (days > 0) {
			return `${days}d ago`;
		} else if (hours > 0) {
			return `${hours}h ago`;
		} else if (minutes > 0) {
			return `${minutes}m ago`;
		} else {
			return 'Just now';
		}
	};

	return (
		<Popover 
			isOpen={isOpen} 
			onClose={() => setIsOpen(false)}
			placement="bottom-end"
			closeOnBlur={true}
		>
			<PopoverTrigger>
				<Box position="relative">
					<Tooltip label="Notifications" hasArrow>
						<IconButton
							icon={<FiBell />}
							size="lg"
							borderRadius="full"
							variant="ghost"
							color="gray.300"
							_hover={{
								bg: "purple.900",
								color: "purple.400"
							}}
							transition="all 0.2s"
							aria-label="Notifications"
							onClick={() => setIsOpen(!isOpen)}
						/>
					</Tooltip>
					
					{unreadCount > 0 && (
						<MotionBox
							initial={{ scale: 0 }}
							animate={{ scale: 1 }}
							transition={{ type: "spring", stiffness: 500, damping: 30 }}
						>
							<Circle
								size="20px"
								bg="red.500"
								color="white"
								position="absolute"
								top="-2px"
								right="-2px"
								fontSize="xs"
								fontWeight="bold"
							>
								{unreadCount > 99 ? "99+" : unreadCount}
							</Circle>
						</MotionBox>
					)}
				</Box>
			</PopoverTrigger>

			<PopoverContent
				bg="gray.800"
				borderColor="gray.600"
				borderRadius="2xl"
				boxShadow="2xl"
				w="400px"
				maxH="600px"
			>
				<PopoverHeader
					borderColor="gray.600"
					borderRadius="2xl 2xl 0 0"
					bg="gray.750"
					py={4}
				>
					<HStack justify="space-between" align="center">
						<HStack spacing={2}>
							<Icon as={FiBell} color="purple.400" />
							<Text fontSize="lg" fontWeight="bold" color="white">
								Notifications
							</Text>
							{unreadCount > 0 && (
								<Badge colorScheme="red" borderRadius="full">
									{unreadCount}
								</Badge>
							)}
						</HStack>
						
						{unreadCount > 0 && (
							<Button
								size="xs"
								variant="ghost"
								colorScheme="purple"
								leftIcon={<FiCheckCircle />}
								onClick={handleMarkAllAsRead}
								_hover={{ bg: "purple.900" }}
							>
								Mark All Read
							</Button>
						)}
					</HStack>
				</PopoverHeader>

				<PopoverBody p={0} maxH="400px" overflowY="auto">
					{loading ? (
						<VStack spacing={3} p={4}>
							{[...Array(3)].map((_, i) => (
								<Skeleton key={i} height="60px" borderRadius="xl" />
							))}
						</VStack>
					) : notifications.length === 0 ? (
						<Center py={12}>
							<VStack spacing={3}>
								<Icon as={FiBell} size="3rem" color="gray.500" />
								<Text color="gray.400" fontSize="sm">
									No notifications yet
								</Text>
							</VStack>
						</Center>
					) : (
						<VStack spacing={0} divider={<Divider borderColor="gray.700" />}>
							{notifications.slice(0, 10).map((notification, index) => (
								<MotionBox
									key={notification.id}
									initial={{ opacity: 0, x: -20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ duration: 0.3, delay: index * 0.05 }}
									w="full"
								>
									<HStack
										p={4}
										spacing={3}
										align="start"
										cursor="pointer"
										_hover={{ bg: "gray.750" }}
										transition="all 0.2s"
										onClick={() => handleNotificationClick(notification)}
										bg={notification.isRead ? "transparent" : "purple.900"}
										position="relative"
									>
										{/* Notification Icon */}
										<Circle
											size="40px"
											bg={getNotificationColor(notification.type, notification.isRead)}
											color="white"
											flexShrink={0}
										>
											<Icon as={getNotificationIcon(notification.type)} size="1.2rem" />
										</Circle>

										{/* Notification Content */}
										<VStack align="start" spacing={1} flex={1} minW={0}>
											<Text
												fontSize="sm"
												fontWeight={notification.isRead ? "medium" : "bold"}
												color={notification.isRead ? "gray.300" : "white"}
												noOfLines={2}
											>
												{notification.title}
											</Text>
											<Text
												fontSize="xs"
												color="gray.400"
												noOfLines={2}
											>
												{notification.message}
											</Text>
											<Text fontSize="xs" color="gray.500">
												{formatTimeAgo(notification.createdAt)}
											</Text>
										</VStack>

										{/* Action Buttons */}
										<VStack spacing={1}>
											{!notification.isRead && (
												<Tooltip label="Mark as read" hasArrow>
													<IconButton
														icon={<FiCheck />}
														size="xs"
														variant="ghost"
														colorScheme="green"
														onClick={(e) => {
															e.stopPropagation();
															markAsRead(notification.id);
														}}
														aria-label="Mark as read"
													/>
												</Tooltip>
											)}
											<Tooltip label="Delete" hasArrow>
												<IconButton
													icon={<FiTrash2 />}
													size="xs"
													variant="ghost"
													colorScheme="red"
													onClick={(e) => handleDeleteNotification(notification.id, e)}
													aria-label="Delete notification"
												/>
											</Tooltip>
										</VStack>
									</HStack>
								</MotionBox>
							))}
						</VStack>
					)}
				</PopoverBody>

				{notifications.length > 0 && (
					<PopoverFooter borderColor="gray.600" bg="gray.750">
						<Flex justify="center">
							<Button
								size="sm"
								variant="ghost"
								colorScheme="purple"
								onClick={() => {
									navigate("/notifications");
									setIsOpen(false);
								}}
								_hover={{ bg: "purple.900" }}
							>
								View All Notifications
							</Button>
						</Flex>
					</PopoverFooter>
				)}
			</PopoverContent>
		</Popover>
	);
};

export default NotificationBell;