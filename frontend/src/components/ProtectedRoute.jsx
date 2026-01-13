import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Spinner, Box, VStack } from "@chakra-ui/react";

const ProtectedRoute = ({ children, requiredRole = null }) => {
	const { isAuthenticated, user, loading } = useAuth();
	const location = useLocation();

	if (loading) {
		return (
			<Box 
				minH="100vh" 
				display="flex" 
				alignItems="center" 
				justifyContent="center"
			>
				<VStack spacing={4}>
					<Spinner size="xl" color="purple.500" thickness="4px" />
				</VStack>
			</Box>
		);
	}

	if (!isAuthenticated) {
		return <Navigate to="/login" state={{ from: location }} replace />;
	}

	if (requiredRole && user?.role !== requiredRole) {
		return <Navigate to="/unauthorized" replace />;
	}

	return children;
};

export default ProtectedRoute;
