import { 
	Button, 
	Container, 
	Flex, 
	HStack, 
	Text, 
	Box,
	Menu,
	MenuButton,
	MenuList,
	MenuItem,
	MenuDivider,
	Avatar,
	useToast,
	Circle,
	IconButton,
	Badge,
	VStack,
	Tooltip,
} from "@chakra-ui/react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

import { PlusSquareIcon } from "@chakra-ui/icons";
import { IoStorefront } from "react-icons/io5";
import { FiUser, FiLogOut, FiLogIn, FiUserPlus, FiShoppingCart, FiGift, FiHeart } from "react-icons/fi";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../contexts/WishlistContext";
import NotificationBell from "./NotificationBell";
import { api } from "../services/api";

const MotionBox = motion(Box);

const Navbar = () => {
	const location = useLocation();
	const { user, isAuthenticated, logout } = useAuth();
	const { getTotalQuantity } = useCart();
	const { wishlistCount } = useWishlist();
	const toast = useToast();
	
	const [loyaltyPoints, setLoyaltyPoints] = useState(0);
	const [loading, setLoading] = useState(false);
	
	const cartItemCount = getTotalQuantity();

	// Fetch loyalty points when user is authenticated
	useEffect(() => {
		const fetchLoyaltyPoints = async () => {
			if (isAuthenticated && user?.role !== "admin") {
				try {
					setLoading(true);
					const response = await api.loyalty.getDetails();
					// Backend returns { success: true, data: { loyaltyPoints: ... } }
					setLoyaltyPoints(response.data.data?.loyaltyPoints || 0);
				} catch (error) {
					console.error("Error fetching loyalty points:", error);
				} finally {
					setLoading(false);
				}
			}
		};

		fetchLoyaltyPoints();
		
		// Listen for loyalty points updates with proper event handling
		const handlePointsUpdate = (event) => {
			if (event.detail && event.detail.points !== undefined) {
				setLoyaltyPoints(event.detail.points);
			} else {
				// If no detail provided, refetch from server
				fetchLoyaltyPoints();
			}
		};
		
		window.addEventListener('loyaltyPointsUpdated', handlePointsUpdate);
		
		// Refresh points every 60 seconds (reduced frequency to avoid overload)
		const interval = setInterval(fetchLoyaltyPoints, 60000);
		
		return () => {
			window.removeEventListener('loyaltyPointsUpdated', handlePointsUpdate);
			clearInterval(interval);
		};
	}, [isAuthenticated, user]);

	const handleLogout = async () => {
		const { success, message } = await logout();
		toast({
			title: success ? "Success" : "Error",
			description: message,
			status: success ? "success" : "error",
			duration: 3000,
			isClosable: true,
		});
	};

	return (
		<MotionBox
			position="sticky"
			top="0"
			zIndex="sticky"
			backdropFilter="blur(10px)"
			bg="rgba(26, 32, 44, 0.8)"
			borderBottom="1px"
			borderColor="gray.700"
			shadow="0 4px 6px -1px rgba(0, 0, 0, 0.3)"
			initial={{ y: -80 }}
			animate={{ y: 0 }}
			transition={{ duration: 0.6, ease: "easeOut" }}
		>
			<Container maxW={"1200px"} px={6}>
				<Flex
					h={20}
					alignItems={"center"}
					justifyContent={"space-between"}
					flexDir={{
						base: "column",
						md: "row",
					}}
					py={{ base: 4, md: 0 }}
				>
					<MotionBox
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
					>
						<Link to={"/"}>
							<Flex alignItems="center" gap={3}>
								<Box
									p={2}
									borderRadius="xl"
									bgGradient="linear(135deg, blue.400, purple.500, pink.400)"
									color="white"
								>
									<IoStorefront size={28} />
								</Box>
								<Box>
									<Text
										fontSize={{ base: "24", md: "32" }}
										fontWeight={"800"}
										lineHeight="1"
										bgGradient={"linear(135deg, blue.400, purple.500, pink.400)"}
										bgClip={"text"}
										letterSpacing="-0.02em"
									>
										MSK MART
									</Text>
									<Text 
										fontSize="sm" 
										color="gray.400"
										fontWeight="500"
									>
										Professional Store
									</Text>
								</Box>
							</Flex>
						</Link>
					</MotionBox>

					{/* Navigation Links - Only show on larger screens */}
					<HStack spacing={6} display={{ base: "none", lg: "flex" }}>
						<Link to="/">
							<Text
								fontWeight="600"
								color="gray.300"
								_hover={{ color: "purple.500" }}
								transition="color 0.2s"
							>
								Home
							</Text>
						</Link>
						<Link to="/products">
							<Text
								fontWeight="600"
								color="gray.300"
								_hover={{ color: "purple.500" }}
								transition="color 0.2s"
							>
								Products
							</Text>
						</Link>
						{isAuthenticated && user?.role === "admin" && (
							<Link to="/dashboard">
								<Text
									fontWeight="600"
									color="gray.300"
									_hover={{ color: "purple.500" }}
									transition="color 0.2s"
								>
									Dashboard
								</Text>
							</Link>
						)}
						<Link to="/contact">
							<Text
								fontWeight="600"
								color="gray.300"
								_hover={{ color: "purple.500" }}
								transition="color 0.2s"
							>
								Contact
							</Text>
						</Link>
					</HStack>

					<HStack spacing={4} alignItems={"center"}>
						{isAuthenticated ? (
							<>
								{user?.role === "admin" && (
									<MotionBox whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
										<Link to={"/create"}>
											<Button
												leftIcon={<PlusSquareIcon />}
												bgGradient="linear(135deg, blue.400, purple.500)"
												color="white"
												_hover={{
													bgGradient: "linear(135deg, blue.500, purple.600)",
													transform: "translateY(-2px)",
													shadow: "lg"
												}}
												_active={{
													transform: "translateY(0px)"
												}}
												borderRadius="xl"
												px={6}
												py={6}
												fontWeight="600"
												transition="all 0.2s"
												size="lg"
												variant={location.pathname === "/create" ? "solid" : "outline"}
												borderColor={location.pathname === "/create" ? "transparent" : "purple.400"}
											>
												Add Product
											</Button>
										</Link>
									</MotionBox>
								)}

								{/* Cart Icon for Users */}
								{user?.role !== "admin" && (
									<>
										{/* Loyalty Points Badge */}
										<Link to="/lucky-draw">
											<Tooltip 
												label={`Click to view Lucky Draw. ${100 - loyaltyPoints} more points to spin!`}
												placement="bottom"
												hasArrow
											>
												<Box position="relative">
													<MotionBox 
														whileHover={{ scale: 1.05 }} 
														whileTap={{ scale: 0.95 }}
													>
														<Badge
															colorScheme="purple"
															fontSize="md"
															px={3}
															py={2}
															borderRadius="full"
															bgGradient="linear(to-r, purple.500, pink.500)"
															color="white"
															fontWeight="700"
															cursor="pointer"
															display="flex"
															alignItems="center"
															gap={2}
															_hover={{
																bgGradient: "linear(to-r, purple.600, pink.600)",
																transform: "translateY(-2px)",
																shadow: "lg"
															}}
															transition="all 0.2s"
														>
															<FiGift size={16} />
															{loading ? "..." : loyaltyPoints} pts
														</Badge>
													</MotionBox>
													{loyaltyPoints >= 100 && (
														<Circle
															size="12px"
															bg="green.400"
															position="absolute"
															top="-2px"
															right="-2px"
															border="2px solid"
															borderColor="gray.800"
															animation="pulse 2s infinite"
														/>
													)}
												</Box>
											</Tooltip>
										</Link>

										<MotionBox whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
											<Link to="/wishlist">
												<Box position="relative">
													<IconButton
														icon={<FiHeart />}
														size="lg"
														borderRadius="full"
														variant="ghost"
														color="gray.300"
														_hover={{
															bg: "red.900",
															color: "red.400"
														}}
														transition="all 0.2s"
														aria-label="Wishlist"
													/>
													{wishlistCount > 0 && (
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
															{wishlistCount}
														</Circle>
													)}
												</Box>
											</Link>
										</MotionBox>

										<NotificationBell />

										<MotionBox whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
											<Link to="/cart">
												<Box position="relative">
													<IconButton
														icon={<FiShoppingCart />}
														size="lg"
														borderRadius="full"
														variant="ghost"
														color="gray.300"
														_hover={{
															bg: "purple.900",
															color: "purple.500"
														}}
														transition="all 0.2s"
														aria-label="Shopping cart"
													/>
													{cartItemCount > 0 && (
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
															{cartItemCount > 99 ? "99+" : cartItemCount}
														</Circle>
													)}
												</Box>
											</Link>
										</MotionBox>
									</>
								)}

								<Menu>
									<MenuButton>
										<MotionBox whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
											<Avatar 
												size="md" 
												name={user?.name}
												bg="purple.500"
												color="white"
												cursor="pointer"
											/>
										</MotionBox>
									</MenuButton>
									<MenuList bg="gray.800" borderColor="gray.700">
										<MenuItem icon={<FiUser />} bg="gray.800" _hover={{ bg: "gray.700" }}>
											<VStack align="start" spacing={0}>
												<Text fontWeight="600" color="white">{user?.name}</Text>
												<Text fontSize="xs" color="gray.400">
													{user?.email}
												</Text>
											</VStack>
										</MenuItem>
										<MenuItem bg="gray.800" _hover={{ bg: "gray.700" }}>
											<Text fontSize="sm" color="gray.400">
												{user?.role === "admin" ? "Administrator" : "Customer"}
											</Text>
										</MenuItem>
										
										{/* Loyalty Points in Menu for Users */}
										{user?.role !== "admin" && (
											<>
												<MenuDivider />
												<Link to="/lucky-draw">
													<MenuItem icon={<FiGift />} bg="gray.800" _hover={{ bg: "gray.700" }}>
														<HStack justify="space-between" w="full">
															<VStack align="start" spacing={0}>
																<Text fontWeight="600" color="purple.400">Loyalty Points</Text>
																<Text fontSize="xs" color="gray.400">
																	{loyaltyPoints >= 100 
																		? "Ready to spin!" 
																		: `${100 - loyaltyPoints} more to spin`
																	}
																</Text>
															</VStack>
															<Badge
																colorScheme="purple"
																fontSize="lg"
																px={2}
																py={1}
																borderRadius="md"
															>
																{loading ? "..." : loyaltyPoints}
															</Badge>
														</HStack>
													</MenuItem>
												</Link>
											</>
										)}
										
										<MenuDivider />
										<MenuItem 
											icon={<FiLogOut />} 
											onClick={handleLogout}
											bg="gray.800" 
											_hover={{ bg: "red.900" }}
											color="red.400"
										>
											Logout
										</MenuItem>
									</MenuList>
								</Menu>
							</>
						) : (
							<>
								<MotionBox whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
									<Link to="/login">
										<Button
											leftIcon={<FiLogIn />}
											variant="outline"
											borderColor="blue.400"
											color="blue.400"
											_hover={{
												bg: "blue.400",
												color: "white",
												transform: "translateY(-2px)",
												shadow: "lg"
											}}
											_active={{ transform: "translateY(0px)" }}
											borderRadius="xl"
											px={6}
											py={6}
											fontWeight="600"
											transition="all 0.2s"
											size="lg"
										>
											Login
										</Button>
									</Link>
								</MotionBox>

								<MotionBox whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
									<Link to="/signup">
										<Button
											leftIcon={<FiUserPlus />}
											bgGradient="linear(135deg, green.400, blue.500)"
											color="white"
											_hover={{
												bgGradient: "linear(135deg, green.500, blue.600)",
												transform: "translateY(-2px)",
												shadow: "lg"
											}}
											_active={{ transform: "translateY(0px)" }}
											borderRadius="xl"
											px={6}
											py={6}
											fontWeight="600"
											transition="all 0.2s"
											size="lg"
										>
											Sign Up
										</Button>
									</Link>
								</MotionBox>
							</>
						)}
					</HStack>
				</Flex>
			</Container>
		</MotionBox>
	);
};
export default Navbar;
