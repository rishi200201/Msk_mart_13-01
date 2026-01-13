import { useState, useEffect } from "react";
import {
	Box,
	Container,
	Heading,
	Grid,
	Card,
	CardBody,
	CardHeader,
	Text,
	VStack,
	HStack,
	Badge,
	Table,
	Thead,
	Tbody,
	Tr,
	Th,
	Td,
	TableContainer,
	useToast,
	Spinner,
	Flex,
	Icon,
	Progress,
	Avatar,
	SimpleGrid,
	Divider,
	Tooltip,
	IconButton,
	Button,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import {
	FiShoppingCart,
	FiUsers,
	FiPackage,
	FiDollarSign,
	FiAlertCircle,
	FiClock,
	FiTrendingUp,
	FiTrendingDown,
	FiRefreshCw,
	FiBarChart2,
	FiPieChart,
	FiActivity,
	FiShoppingBag,
	FiCreditCard,
	FiChevronLeft,
	FiChevronRight,
} from "react-icons/fi";
import { api } from "../services/api";

const MotionBox = motion(Box);
const MotionCard = motion(Card);

const DashboardPage = () => {
	const [stats, setStats] = useState(null);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [currentPage, setCurrentPage] = useState(1);
	const ordersPerPage = 5;
	const toast = useToast();

	useEffect(() => {
		fetchDashboardStats();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const fetchDashboardStats = async (isRefresh = false) => {
		try {
			if (isRefresh) {
				setRefreshing(true);
			} else {
				setLoading(true);
			}
			const response = await api.dashboard.getStats();
			if (response.data.success) {
				setStats(response.data.data);
				if (isRefresh) {
					toast({
						title: "Success",
						description: "Dashboard data refreshed",
						status: "success",
						duration: 2000,
						isClosable: true,
					});
				}
			}
		} catch (error) {
			console.error("Dashboard error:", error);
			toast({
				title: "Error",
				description: error.response?.data?.message || "Failed to fetch dashboard stats",
				status: "error",
				duration: 5000,
				isClosable: true,
			});
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	};

	const formatCurrency = (amount) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
		}).format(amount || 0);
	};

	const formatDate = (date) => {
		return new Date(date).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const getStatusColor = (status) => {
		const colors = {
			pending: "yellow",
			processing: "blue",
			shipped: "purple",
		delivered: "green",
		cancelled: "red",
	};
	return colors[status] || "gray";
};

// Get recent stats for comparison (mock calculation)
const getRecentGrowth = (type) => {
	if (!stats) return 0;
	// Mock calculation - in real scenario, you'd compare with previous period
	const baseValues = {
		revenue: 15.3,
		orders: 12.5,
		products: 8.2,
		users: 23.7,
	};
	return baseValues[type] || 0;
};

	// Pagination logic for orders
	const indexOfLastOrder = currentPage * ordersPerPage;
	const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
	const currentOrders = stats?.recentOrders?.slice(indexOfFirstOrder, indexOfLastOrder) || [];
	const totalPages = stats?.recentOrders ? Math.ceil(stats.recentOrders.length / ordersPerPage) : 0;

	const handlePageChange = (pageNumber) => {
		setCurrentPage(pageNumber);
	};

	const StatCard = ({ icon, label, value, helpText, colorScheme, growth }) => (
		<MotionCard
			whileHover={{ y: -8, shadow: "2xl" }}
			bg="gray.800"
			borderRadius="2xl"
			border="1px"
			borderColor="gray.700"
			overflow="hidden"
			position="relative"
			_before={{
				content: '""',
				position: "absolute",
				top: 0,
				left: 0,
				right: 0,
				height: "4px",
				bgGradient: `linear(to-r, ${colorScheme}.400, ${colorScheme}.600)`,
			}}
			transition={{ duration: 0.3 }}
		>
			<CardBody p={6}>
				<Flex justify="space-between" align="start" mb={4}>
					<Flex
						bg={`${colorScheme}.900`}
						p={4}
						borderRadius="xl"
						color={`${colorScheme}.400`}
						boxShadow={`0 0 20px ${colorScheme}.900`}
					>
						<Icon as={icon} boxSize={7} />
					</Flex>
					{growth && (
						<Tooltip label={`${Math.abs(growth)}% from last period`} placement="top">
							<Badge
								colorScheme={growth > 0 ? "green" : "red"}
								borderRadius="full"
								px={3}
								py={1}
								fontSize="sm"
								display="flex"
								alignItems="center"
								gap={1}
							>
								<Icon as={growth > 0 ? FiTrendingUp : FiTrendingDown} />
								{Math.abs(growth)}%
							</Badge>
						</Tooltip>
					)}
				</Flex>
				<VStack align="start" spacing={1}>
					<Text color="gray.400" fontSize="sm" fontWeight="600" textTransform="uppercase" letterSpacing="wide">
						{label}
					</Text>
					<Text fontSize="4xl" fontWeight="900" color="white" lineHeight="1">
						{value}
					</Text>
					{helpText && (
						<Text color="gray.500" fontSize="xs" fontWeight="500">
							{helpText}
						</Text>
					)}
				</VStack>
			</CardBody>
		</MotionCard>
	);

	if (loading) {
		return (
			<Box minH="100vh" bg="gray.900" display="flex" alignItems="center" justifyContent="center">
				<VStack spacing={6}>
					<Box position="relative">
						<Spinner 
							size="xl" 
							color="purple.500" 
							thickness="4px"
							speed="0.8s"
						/>
						<Icon 
							as={FiActivity} 
							boxSize={8} 
							color="purple.400"
							position="absolute"
							top="50%"
							left="50%"
							transform="translate(-50%, -50%)"
						/>
					</Box>
					<VStack spacing={2}>
						<Text color="white" fontSize="xl" fontWeight="700">Loading Dashboard</Text>
						<Text color="gray.400" fontSize="sm">Fetching latest analytics...</Text>
					</VStack>
				</VStack>
			</Box>
		);
	}

	if (!stats) {
		return (
			<Box minH="100vh" bg="gray.900" display="flex" alignItems="center" justifyContent="center">
				<Text color="gray.400" fontSize="lg">No data available</Text>
			</Box>
		);
	}

	return (
		<Box minH="100vh" bg="gray.900" py={8}>
			<Container maxW="1400px">
				<MotionBox
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
				>
					{/* Header */}
					<Flex justify="space-between" align="center" mb={8} flexWrap="wrap" gap={4}>
						<Box>
							<Heading
								bgGradient="linear(135deg, blue.400, purple.500, pink.400)"
								bgClip="text"
								fontSize={{ base: "3xl", md: "4xl", lg: "5xl" }}
								fontWeight="900"
								letterSpacing="-0.02em"
								mb={2}
							>
								Admin Dashboard
							</Heading>
							<HStack spacing={3}>
								<Icon as={FiBarChart2} color="gray.500" boxSize={5} />
								<Text color="gray.400" fontSize="lg">
									Real-time store analytics and insights
								</Text>
							</HStack>
						</Box>
						<HStack spacing={3}>
							<Tooltip label="Refresh data" placement="left">
								<IconButton
									icon={<Icon as={FiRefreshCw} />}
									onClick={() => fetchDashboardStats(true)}
									isLoading={refreshing}
									colorScheme="purple"
									variant="outline"
									size="lg"
									borderRadius="xl"
									_hover={{
										transform: "rotate(180deg)",
										transition: "transform 0.6s ease",
									}}
								/>
							</Tooltip>
							<Text color="gray.500" fontSize="sm">
								Last updated: {new Date().toLocaleTimeString()}
							</Text>
						</HStack>
					</Flex>

					{/* Overview Stats */}
					<SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={8}>
						<StatCard
							icon={FiDollarSign}
							label="Total Revenue"
							value={formatCurrency(stats.overview.totalRevenue)}
							helpText="All time earnings"
							colorScheme="green"
							growth={getRecentGrowth('revenue')}
						/>
						<StatCard
							icon={FiShoppingCart}
							label="Total Orders"
							value={stats.overview.totalOrders}
							helpText="Completed + Pending"
							colorScheme="blue"
							growth={getRecentGrowth('orders')}
						/>
						<StatCard
							icon={FiPackage}
							label="Total Products"
							value={stats.overview.totalProducts}
							helpText="Active inventory"
							colorScheme="purple"
							growth={getRecentGrowth('products')}
						/>
						<StatCard
							icon={FiUsers}
							label="Total Users"
							value={stats.overview.totalUsers}
							helpText="Registered customers"
							colorScheme="pink"
							growth={getRecentGrowth('users')}
						/>
					</SimpleGrid>

					{/* Quick Stats Row */}
					<Grid
						templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }}
						gap={6}
						mb={8}
					>
						<MotionCard
							whileHover={{ y: -4 }}
							bg="gray.800"
							borderRadius="xl"
							border="1px"
							borderColor="gray.700"
							p={6}
						>
							<HStack spacing={4}>
								<Flex
									bg="blue.900"
									p={3}
									borderRadius="lg"
									color="blue.400"
								>
									<Icon as={FiShoppingBag} boxSize={6} />
								</Flex>
								<Box flex={1}>
									<Text color="gray.400" fontSize="sm" fontWeight="600">
										Pending Orders
									</Text>
									<Text color="white" fontSize="2xl" fontWeight="bold">
										{stats.ordersByStatus?.find(s => s._id === 'pending')?.count || 0}
									</Text>
								</Box>
							</HStack>
						</MotionCard>

						<MotionCard
							whileHover={{ y: -4 }}
							bg="gray.800"
							borderRadius="xl"
							border="1px"
							borderColor="gray.700"
							p={6}
						>
							<HStack spacing={4}>
								<Flex
									bg="green.900"
									p={3}
									borderRadius="lg"
									color="green.400"
								>
									<Icon as={FiCreditCard} boxSize={6} />
								</Flex>
								<Box flex={1}>
									<Text color="gray.400" fontSize="sm" fontWeight="600">
										Avg Order Value
									</Text>
									<Text color="white" fontSize="2xl" fontWeight="bold">
										{formatCurrency(
											stats.overview.totalOrders > 0
												? stats.overview.totalRevenue / stats.overview.totalOrders
												: 0
										)}
									</Text>
								</Box>
							</HStack>
						</MotionCard>

						<MotionCard
							whileHover={{ y: -4 }}
							bg="gray.800"
							borderRadius="xl"
							border="1px"
							borderColor="gray.700"
							p={6}
						>
							<HStack spacing={4}>
								<Flex
									bg="orange.900"
									p={3}
									borderRadius="lg"
									color="orange.400"
								>
									<Icon as={FiAlertCircle} boxSize={6} />
								</Flex>
								<Box flex={1}>
									<Text color="gray.400" fontSize="sm" fontWeight="600">
										Low Stock Items
									</Text>
									<Text color="white" fontSize="2xl" fontWeight="bold">
										{stats.lowStockProducts?.length || 0}
									</Text>
								</Box>
							</HStack>
						</MotionCard>
					</Grid>

					<Grid
						templateColumns={{ base: "1fr", lg: "repeat(2, 1fr)" }}
						gap={6}
						mb={8}
					>
						{/* Order Status Distribution */}
						<MotionCard
							initial={{ opacity: 0, x: -20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.5, delay: 0.2 }}
							bg="gray.800"
							borderRadius="2xl"
							border="1px"
							borderColor="gray.700"
						>
							<CardHeader pb={2}>
								<HStack spacing={3}>
									<Icon as={FiPieChart} color="purple.400" boxSize={5} />
									<Heading size="md" color="white">
										Order Status Distribution
									</Heading>
								</HStack>
							</CardHeader>
							<Divider borderColor="gray.700" />
							<CardBody pt={4}>
								{stats.ordersByStatus && stats.ordersByStatus.length > 0 ? (
									<VStack spacing={5} align="stretch">
										{stats.ordersByStatus.map((item, index) => {
											const percentage = stats.overview.totalOrders > 0 
												? (item.count / stats.overview.totalOrders) * 100 
												: 0;
											return (
												<MotionBox
													key={index}
													initial={{ opacity: 0, x: -20 }}
													animate={{ opacity: 1, x: 0 }}
													transition={{ duration: 0.3, delay: index * 0.1 }}
												>
													<Flex justify="space-between" mb={2} align="center">
														<HStack spacing={3}>
															<Badge 
																colorScheme={getStatusColor(item._id)} 
																borderRadius="lg"
																px={3}
																py={1}
																fontSize="sm"
																fontWeight="600"
																textTransform="capitalize"
															>
																{item._id}
															</Badge>
															<Text color="gray.300" fontSize="sm" fontWeight="500">
																{item.count} orders
															</Text>
														</HStack>
														<HStack spacing={2}>
															<Text color="white" fontSize="lg" fontWeight="bold">
																{percentage.toFixed(1)}%
															</Text>
														</HStack>
													</Flex>
													<Progress
														value={percentage}
														colorScheme={getStatusColor(item._id)}
														borderRadius="full"
														size="md"
														hasStripe
														isAnimated
													/>
												</MotionBox>
											);
										})}
									</VStack>
								) : (
									<Flex direction="column" align="center" justify="center" py={8}>
										<Icon as={FiShoppingCart} boxSize={12} color="gray.600" mb={3} />
										<Text color="gray.500" textAlign="center">
											No orders yet
										</Text>
									</Flex>
								)}
							</CardBody>
						</MotionCard>

						{/* Top Selling Products */}
						<MotionCard
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.5, delay: 0.2 }}
							bg="gray.800"
							borderRadius="2xl"
							border="1px"
							borderColor="gray.700"
						>
							<CardHeader pb={2}>
								<HStack spacing={3}>
									<Icon as={FiTrendingUp} color="green.400" boxSize={5} />
									<Heading size="md" color="white">
										Top Selling Products
									</Heading>
								</HStack>
							</CardHeader>
							<Divider borderColor="gray.700" />
							<CardBody pt={4}>
								{stats.topSellingProducts && stats.topSellingProducts.length > 0 ? (
									<VStack spacing={4} align="stretch">
										{stats.topSellingProducts.map((item, index) => (
											<MotionBox
												key={index}
												initial={{ opacity: 0, y: 20 }}
												animate={{ opacity: 1, y: 0 }}
												transition={{ duration: 0.3, delay: index * 0.1 }}
												p={4}
												bg="gray.900"
												borderRadius="xl"
												border="1px"
												borderColor="gray.700"
												_hover={{ 
													borderColor: "purple.500",
													transform: "translateX(4px)",
													transition: "all 0.2s"
												}}
											>
												<Flex justify="space-between" align="center" gap={3}>
													<HStack flex={1} spacing={4}>
														<Badge
															colorScheme="purple"
															borderRadius="full"
															w="40px"
															h="40px"
															display="flex"
															alignItems="center"
															justifyContent="center"
															fontSize="lg"
															fontWeight="bold"
														>
															{index + 1}
														</Badge>
														<Box flex={1}>
															<Text color="white" fontWeight="700" noOfLines={1} mb={1}>
																{item.productDetails?.name || 'Unknown Product'}
															</Text>
															<HStack spacing={2}>
																<Badge colorScheme="blue" fontSize="xs">
																	{item.totalQuantity} sold
																</Badge>
																<Text color="gray.500" fontSize="xs">
																	•
																</Text>
																<Text color="gray.400" fontSize="xs" fontWeight="600">
																	Revenue: {formatCurrency(item.totalRevenue)}
																</Text>
															</HStack>
														</Box>
													</HStack>
													<VStack spacing={0} align="end">
														<Text color="green.400" fontWeight="900" fontSize="xl">
															{formatCurrency(item.totalRevenue)}
														</Text>
														<Text color="gray.500" fontSize="xs">
															total sales
														</Text>
													</VStack>
												</Flex>
											</MotionBox>
										))}
									</VStack>
								) : (
									<Flex direction="column" align="center" justify="center" py={8}>
										<Icon as={FiPackage} boxSize={12} color="gray.600" mb={3} />
										<Text color="gray.500" textAlign="center">
											No sales data available
										</Text>
									</Flex>
								)}
							</CardBody>
						</MotionCard>
					</Grid>

					{/* Low Stock Alert */}
					{stats.lowStockProducts && stats.lowStockProducts.length > 0 && (
						<MotionCard
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5, delay: 0.3 }}
							bg="gray.800"
							borderRadius="2xl"
							border="1px"
							borderColor="orange.600"
							mb={8}
							overflow="hidden"
							position="relative"
						>
							<Box
								position="absolute"
								top={0}
								left={0}
								right={0}
								h="3px"
								bgGradient="linear(to-r, orange.400, red.500)"
							/>
							<CardHeader pb={2}>
								<Flex align="center" gap={3}>
									<Flex
										bg="orange.900"
										p={2}
										borderRadius="lg"
										boxShadow="0 0 20px rgba(251, 146, 60, 0.3)"
									>
										<Icon as={FiAlertCircle} color="orange.400" boxSize={6} />
									</Flex>
									<Heading size="md" color="white">
										Low Stock Alert
									</Heading>
									<Badge 
										colorScheme="orange" 
										borderRadius="full" 
										px={3} 
										py={1}
										fontSize="sm"
										fontWeight="700"
									>
										{stats.lowStockProducts.length} items
									</Badge>
								</Flex>
							</CardHeader>
							<Divider borderColor="gray.700" />
							<CardBody pt={4}>
								<Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }} gap={4}>
									{stats.lowStockProducts.map((product, index) => (
										<MotionBox
											key={index}
											initial={{ opacity: 0, scale: 0.9 }}
											animate={{ opacity: 1, scale: 1 }}
											transition={{ duration: 0.2, delay: index * 0.05 }}
											p={5}
											bg="gray.900"
											borderRadius="xl"
											border="1px"
											borderColor="gray.700"
											_hover={{
												borderColor: "orange.500",
												transform: "translateY(-4px)",
												boxShadow: "0 8px 24px rgba(251, 146, 60, 0.15)",
												transition: "all 0.3s"
											}}
										>
											<VStack align="start" spacing={3}>
												<Flex justify="space-between" w="full" align="start">
													<Text color="white" fontWeight="700" noOfLines={2} flex={1}>
														{product.name}
													</Text>
													<Badge 
														colorScheme={product.stock < 5 ? "red" : "orange"}
														borderRadius="full"
														fontSize="xs"
														px={2}
													>
														{product.stock}
													</Badge>
												</Flex>
												<HStack spacing={2} flexWrap="wrap">
													<Badge 
														colorScheme="orange" 
														borderRadius="lg"
														fontSize="xs"
														fontWeight="600"
													>
														{product.stock} in stock
													</Badge>
													<Badge 
														colorScheme="purple" 
														borderRadius="lg"
														fontSize="xs"
														textTransform="capitalize"
													>
														{product.category}
													</Badge>
												</HStack>
												<Divider borderColor="gray.700" />
												<Flex justify="space-between" w="full">
													<Text color="gray.400" fontSize="xs" fontWeight="600">
														Price
													</Text>
													<Text color="green.400" fontSize="sm" fontWeight="700">
														{formatCurrency(product.price)}
													</Text>
												</Flex>
											</VStack>
										</MotionBox>
									))}
								</Grid>
							</CardBody>
						</MotionCard>
					)}

					{/* Recent Orders */}
					<MotionCard
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 0.4 }}
						bg="gray.800"
						borderRadius="2xl"
						border="1px"
						borderColor="gray.700"
						overflow="hidden"
						position="relative"
					>
						<Box
							position="absolute"
							top={0}
							left={0}
							right={0}
							h="3px"
							bgGradient="linear(to-r, blue.400, cyan.500)"
						/>
						<CardHeader pb={2}>
							<Flex justify="space-between" align="center">
								<HStack spacing={3}>
									<Flex
										bg="blue.900"
										p={2}
										borderRadius="lg"
										boxShadow="0 0 20px rgba(59, 130, 246, 0.3)"
									>
										<Icon as={FiShoppingBag} color="blue.400" boxSize={5} />
									</Flex>
									<Heading size="md" color="white">
										Recent Orders
									</Heading>
								</HStack>
								<Tooltip label="Last 10 orders" placement="top">
									<Flex
										bg="gray.700"
										p={2}
										borderRadius="lg"
										cursor="help"
									>
										<Icon as={FiClock} color="gray.400" boxSize={5} />
									</Flex>
								</Tooltip>
							</Flex>
						</CardHeader>
						<Divider borderColor="gray.700" />
						<CardBody px={0}>
							<TableContainer>
								<Table variant="simple" colorScheme="gray">
									<Thead bg="gray.900">
										<Tr>
											<Th 
												color="gray.400" 
												borderColor="gray.700"
												textTransform="uppercase"
												fontSize="xs"
												fontWeight="700"
												letterSpacing="wider"
											>
												Order ID
											</Th>
											<Th 
												color="gray.400" 
												borderColor="gray.700"
												textTransform="uppercase"
												fontSize="xs"
												fontWeight="700"
												letterSpacing="wider"
											>
												Customer
											</Th>
											<Th 
												color="gray.400" 
												borderColor="gray.700"
												textTransform="uppercase"
												fontSize="xs"
												fontWeight="700"
												letterSpacing="wider"
											>
												Items
											</Th>
											<Th 
												color="gray.400" 
												borderColor="gray.700"
												textTransform="uppercase"
												fontSize="xs"
												fontWeight="700"
												letterSpacing="wider"
											>
												Total
											</Th>
											<Th 
												color="gray.400" 
												borderColor="gray.700"
												textTransform="uppercase"
												fontSize="xs"
												fontWeight="700"
												letterSpacing="wider"
											>
												Status
											</Th>
											<Th 
												color="gray.400" 
												borderColor="gray.700"
												textTransform="uppercase"
												fontSize="xs"
												fontWeight="700"
												letterSpacing="wider"
											>
												Date
											</Th>
										</Tr>
									</Thead>
									<Tbody>
										{currentOrders && currentOrders.length > 0 ? (
											currentOrders.map((order, index) => (
												<Tr 
													key={index} 
													_hover={{ 
														bg: "gray.750",
														transform: "scale(1.01)",
														transition: "all 0.2s"
													}}
													transition="all 0.2s"
												>
													<Td 
														color="blue.400" 
														borderColor="gray.700" 
														fontFamily="mono" 
														fontSize="sm"
														fontWeight="600"
													>
														#{order._id.slice(-8).toUpperCase()}
													</Td>
													<Td borderColor="gray.700">
														<HStack spacing={3}>
															<Avatar 
																size="sm" 
																name={order.user?.name || 'User'} 
																bg="purple.500"
																boxShadow="0 0 10px rgba(139, 92, 246, 0.4)"
															/>
															<Box>
																<Text color="white" fontWeight="700" fontSize="sm">
																	{order.user?.name || 'Unknown User'}
																</Text>
																<Text color="gray.500" fontSize="xs">
																	{order.user?.email || 'No email'}
																</Text>
															</Box>
														</HStack>
													</Td>
													<Td borderColor="gray.700">
														<Badge 
															colorScheme="purple" 
															borderRadius="lg"
															fontSize="xs"
															fontWeight="600"
														>
															{order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? "s" : ""}
														</Badge>
													</Td>
													<Td borderColor="gray.700">
														<Text color="green.400" fontWeight="900" fontSize="md">
															{formatCurrency(order.totalAmount)}
														</Text>
													</Td>
													<Td borderColor="gray.700">
														<Badge
															colorScheme={getStatusColor(order.status)}
															borderRadius="lg"
															px={3}
															py={1}
															fontSize="xs"
															fontWeight="700"
															textTransform="capitalize"
														>
															{order.status}
														</Badge>
													</Td>
													<Td color="gray.400" fontSize="sm" borderColor="gray.700" fontWeight="500">
														{formatDate(order.createdAt)}
													</Td>
												</Tr>
											))
										) : (
											<Tr>
												<Td colSpan={6} textAlign="center" py={12} borderColor="gray.700">
													<VStack spacing={3}>
														<Icon as={FiShoppingCart} boxSize={12} color="gray.600" />
														<Text color="gray.500" fontSize="lg" fontWeight="600">
															No recent orders
														</Text>
													</VStack>
												</Td>
											</Tr>
										)}
									</Tbody>
								</Table>
							</TableContainer>
							{stats.recentOrders && stats.recentOrders.length > ordersPerPage && (
								<Box p={6} pt={0}>
									<Divider borderColor="gray.700" mb={4} />
									<Flex justify="space-between" align="center" flexWrap="wrap" gap={4}>
										<Text color="gray.400" fontSize="sm" fontWeight="600">
											Showing {indexOfFirstOrder + 1} - {Math.min(indexOfLastOrder, stats.recentOrders.length)} of {stats.recentOrders.length} orders
										</Text>
										<HStack spacing={2}>
											<IconButton
												icon={<Icon as={FiChevronLeft} />}
												onClick={() => handlePageChange(currentPage - 1)}
												isDisabled={currentPage === 1}
												size="sm"
												colorScheme="purple"
												variant="outline"
												borderRadius="lg"
												_disabled={{
													opacity: 0.4,
													cursor: "not-allowed"
												}}
											/>
											{[...Array(totalPages)].map((_, index) => (
												<Button
													key={index}
													onClick={() => handlePageChange(index + 1)}
													size="sm"
													colorScheme={currentPage === index + 1 ? "purple" : "gray"}
													variant={currentPage === index + 1 ? "solid" : "outline"}
													borderRadius="lg"
													fontWeight="700"
													minW="40px"
												>
													{index + 1}
												</Button>
											))}
											<IconButton
												icon={<Icon as={FiChevronRight} />}
												onClick={() => handlePageChange(currentPage + 1)}
												isDisabled={currentPage === totalPages}
												size="sm"
												colorScheme="purple"
												variant="outline"
												borderRadius="lg"
												_disabled={{
													opacity: 0.4,
													cursor: "not-allowed"
												}}
											/>
										</HStack>
									</Flex>
								</Box>
							)}
						</CardBody>
					</MotionCard>

					{/* Products by Category */}
					<Box mt={8}>
						<MotionCard
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5, delay: 0.5 }}
							bg="gray.800"
							borderRadius="2xl"
							border="1px"
							borderColor="gray.700"
							overflow="hidden"
							position="relative"
						>
							<Box
								position="absolute"
								top={0}
								left={0}
								right={0}
								h="3px"
								bgGradient="linear(to-r, purple.400, pink.500)"
							/>
							<CardHeader pb={2}>
								<HStack spacing={3}>
									<Flex
										bg="purple.900"
										p={2}
										borderRadius="lg"
										boxShadow="0 0 20px rgba(139, 92, 246, 0.3)"
									>
										<Icon as={FiBarChart2} color="purple.400" boxSize={5} />
									</Flex>
									<Heading size="md" color="white">
										Products by Category
									</Heading>
								</HStack>
							</CardHeader>
							<Divider borderColor="gray.700" />
							<CardBody pt={4}>
								{stats.productsByCategory && stats.productsByCategory.length > 0 ? (
									<VStack spacing={5} align="stretch">
										{stats.productsByCategory.map((item, index) => {
											const percentage = stats.overview.totalProducts > 0 
												? (item.count / stats.overview.totalProducts) * 100 
												: 0;
											return (
												<MotionBox
													key={index}
													initial={{ opacity: 0, x: -20 }}
													animate={{ opacity: 1, x: 0 }}
													transition={{ duration: 0.3, delay: index * 0.1 }}
												>
													<Flex justify="space-between" mb={2} align="center">
														<HStack spacing={3}>
															<Badge 
																colorScheme="purple" 
																borderRadius="lg"
																px={3}
																py={1}
																fontSize="sm"
																fontWeight="700"
																textTransform="capitalize"
															>
																{item._id}
															</Badge>
															<Text color="gray.300" fontSize="sm" fontWeight="600">
																{item.count} products
															</Text>
														</HStack>
														<HStack spacing={2}>
															<Text color="white" fontSize="lg" fontWeight="900">
																{percentage.toFixed(1)}%
															</Text>
														</HStack>
													</Flex>
													<Progress
														value={percentage}
														colorScheme="purple"
														borderRadius="full"
														size="md"
														hasStripe
														isAnimated
													/>
												</MotionBox>
											);
										})}
									</VStack>
								) : (
									<Flex direction="column" align="center" justify="center" py={8}>
										<Icon as={FiPackage} boxSize={12} color="gray.600" mb={3} />
										<Text color="gray.500" textAlign="center" fontSize="lg" fontWeight="600">
											No products available
										</Text>
									</Flex>
								)}
							</CardBody>
						</MotionCard>
					</Box>

					{/* Payment Methods */}
					<Box mt={8}>
						<MotionCard
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5, delay: 0.5 }}
							bg="gray.800"
							borderRadius="2xl"
							border="1px"
							borderColor="gray.700"
							overflow="hidden"
							position="relative"
						>
							<Box
								position="absolute"
								top={0}
								left={0}
								right={0}
								h="3px"
								bgGradient="linear(to-r, cyan.400, blue.500)"
							/>
							<CardHeader pb={2}>
								<HStack spacing={3}>
									<Flex
										bg="cyan.900"
										p={2}
										borderRadius="lg"
										boxShadow="0 0 20px rgba(34, 211, 238, 0.3)"
									>
										<Icon as={FiCreditCard} color="cyan.400" boxSize={5} />
									</Flex>
									<Heading size="md" color="white">
										Payment Methods
									</Heading>
								</HStack>
							</CardHeader>
							<Divider borderColor="gray.700" />
							<CardBody pt={4}>
								{stats.paymentMethodsDistribution && stats.paymentMethodsDistribution.length > 0 ? (
									<VStack spacing={5} align="stretch">
										{stats.paymentMethodsDistribution.map((item, index) => {
											const totalCompleted = stats.paymentMethodsDistribution.reduce(
												(sum, p) => sum + p.count,
												0
											);
											const percentage = totalCompleted > 0 ? (item.count / totalCompleted) * 100 : 0;
											return (
												<MotionBox
													key={index}
													initial={{ opacity: 0, x: -20 }}
													animate={{ opacity: 1, x: 0 }}
													transition={{ duration: 0.3, delay: index * 0.1 }}
												>
													<Flex justify="space-between" mb={2} align="center">
														<HStack spacing={3}>
															<Badge 
																colorScheme="cyan" 
																borderRadius="lg"
																px={3}
																py={1}
																fontSize="sm"
																fontWeight="700"
																textTransform="capitalize"
															>
																{item._id.replace(/_/g, " ")}
															</Badge>
															<Text color="gray.300" fontSize="sm" fontWeight="600">
																{item.count} transactions
															</Text>
														</HStack>
														<HStack spacing={2}>
															<Text color="white" fontSize="lg" fontWeight="900">
																{percentage.toFixed(1)}%
															</Text>
														</HStack>
													</Flex>
													<Progress
														value={percentage}
														colorScheme="cyan"
														borderRadius="full"
														size="md"
														hasStripe
														isAnimated
													/>
												</MotionBox>
											);
										})}
									</VStack>
								) : (
									<Flex direction="column" align="center" justify="center" py={8}>
										<Icon as={FiCreditCard} boxSize={12} color="gray.600" mb={3} />
										<Text color="gray.500" textAlign="center" fontSize="lg" fontWeight="600">
											No payment data available
										</Text>
									</Flex>
								)}
							</CardBody>
						</MotionCard>
					</Box>
				</MotionBox>
			</Container>
		</Box>
	);
};

export default DashboardPage;
