import { Box } from "@chakra-ui/react";
import { Route, Routes } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

import CreatePage from "./pages/CreatePage";
import HomePage from "./pages/HomePage";
import ComprehensivePage from "./pages/ComprehensivePage";
import ContactPage from "./pages/ContactPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import CartPage from "./pages/CartPage";
import BillingPage from "./pages/BillingPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import BulkUploadPage from "./pages/BulkUploadPage";
import DashboardPage from "./pages/DashboardPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import LuckyDrawPage from "./pages/LuckyDrawPage";
import WishlistPage from "./pages/WishlistPage";
import Navbar from "./components/Navbar";
import LoadingScreen from "./components/LoadingScreen";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import Chatbot from "./components/Chatbot";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { WishlistProvider } from "./contexts/WishlistContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import "./styles/animations.css";
import { Box as ChakraBox, Heading, Text, Button, VStack, Icon } from "@chakra-ui/react";
import { FiAlertTriangle } from "react-icons/fi";
import { Link } from "react-router-dom";

const MotionBox = motion(Box);

// Unauthorized page component
const UnauthorizedPage = () => {
	return (
		<Box minH="100vh" bg="gray.900" display="flex" alignItems="center" justifyContent="center" py={20}>
			<ChakraBox
				maxW="500px"
				w="full"
				bg="gray.800"
				borderRadius="2xl"
				border="1px"
				borderColor="gray.600"
				p={10}
				textAlign="center"
				boxShadow="xl"
			>
				<VStack spacing={6}>
					<Icon as={FiAlertTriangle} boxSize={20} color="orange.500" />
					<Heading fontSize="3xl" fontWeight="900">Access Denied</Heading>
					<Text fontSize="lg" color="gray.400">
						You don&apos;t have permission to access this page. This area is restricted to administrators only.
					</Text>
					<Link to="/">
						<Button
							bgGradient="linear(135deg, blue.400, purple.500)"
							color="white"
							size="lg"
							px={8}
							_hover={{
								bgGradient: "linear(135deg, blue.500, purple.600)",
								transform: "translateY(-2px)",
								shadow: "lg"
							}}
						>
							Go to Home
						</Button>
					</Link>
				</VStack>
			</ChakraBox>
		</Box>
	);
};

function App() {
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		// Simulate initial loading
		const timer = setTimeout(() => {
			setIsLoading(false);
		}, 100);

		return () => clearTimeout(timer);
	}, []);

	const handleLoadingComplete = () => {
		setIsLoading(false);
	};

	if (isLoading) {
		return <LoadingScreen onComplete={handleLoadingComplete} />;
	}

	return (
		<ErrorBoundary>
			<AuthProvider>
				<NotificationProvider>
					<WishlistProvider>
						<CartProvider>
					<MotionBox 
						minH="100vh" 
						bgGradient="linear(to-br, gray.900, blue.900, purple.900)"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.5 }}
					>
						<Navbar />
						<Routes>
							<Route path="/" element={<ComprehensivePage />} />
							<Route path="/products" element={<HomePage />} />
							<Route path="/product/:id" element={<ProductDetailPage />} />
							<Route path="/wishlist" element={<WishlistPage />} />
							<Route path="/lucky-draw" element={<LuckyDrawPage />} />
							<Route path="/contact" element={<ContactPage />} />
							<Route path="/login" element={<LoginPage />} />
							<Route path="/signup" element={<SignupPage />} />
							<Route path="/forgot-password" element={<ForgotPasswordPage />} />
							<Route path="/cart" element={<CartPage />} />
							<Route path="/billing" element={<BillingPage />} />
							<Route path="/order-confirmation" element={<OrderConfirmationPage />} />
							<Route path="/unauthorized" element={<UnauthorizedPage />} />
							<Route 
								path="/create" 
								element={
									<ProtectedRoute requiredRole="admin">
										<CreatePage />
									</ProtectedRoute>
								} 
							/>
							<Route 
								path="/bulk-upload" 
								element={
									<ProtectedRoute requiredRole="admin">
										<BulkUploadPage />
									</ProtectedRoute>
								} 
							/>
							<Route 
								path="/dashboard" 
								element={
									<ProtectedRoute requiredRole="admin">
										<DashboardPage />
									</ProtectedRoute>
								} 
							/>
						</Routes>
						<Chatbot />
					</MotionBox>
				</CartProvider>
				</WishlistProvider>
				</NotificationProvider>
			</AuthProvider>
		</ErrorBoundary>
	);
}

export default App;
