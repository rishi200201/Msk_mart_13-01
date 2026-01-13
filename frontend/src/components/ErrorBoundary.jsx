import React from "react";
import { 
	Box, 
	Button, 
	Container, 
	Heading, 
	Text, 
	VStack, 
	HStack,
	keyframes,
	Icon,
	Flex,
	Badge
} from "@chakra-ui/react";
import { FaTools, FaHome, FaRedo, FaExclamationTriangle } from "react-icons/fa";

// Animation keyframes
const float = keyframes`
	0%, 100% { transform: translateY(0px) rotate(0deg); }
	50% { transform: translateY(-20px) rotate(5deg); }
`;

const pulse = keyframes`
	0%, 100% { transform: scale(1); opacity: 1; }
	50% { transform: scale(1.05); opacity: 0.8; }
`;

const rotate = keyframes`
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
`;

class ErrorBoundary extends React.Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false, error: null, errorInfo: null };
	}

	static getDerivedStateFromError() {
		return { hasError: true };
	}

	componentDidCatch(error, errorInfo) {
		console.error("Error caught by boundary:", error, errorInfo);
		this.setState({
			error,
			errorInfo
		});
	}

	handleReset = () => {
		this.setState({ hasError: false, error: null, errorInfo: null });
		window.location.href = "/";
	};

	handleRefresh = () => {
		window.location.reload();
	};

	render() {
		if (this.state.hasError) {
			return (
				<Box 
					minH="100vh" 
					display="flex" 
					alignItems="center" 
					justifyContent="center"
					bgGradient="linear(to-br, purple.50, blue.50, pink.50)"
					position="relative"
					overflow="hidden"
				>
					{/* Animated background elements */}
					<Box
						position="absolute"
						top="10%"
						left="10%"
						w="300px"
						h="300px"
						borderRadius="full"
						bg="purple.200"
						opacity="0.2"
						filter="blur(60px)"
						animation={`${float} 6s ease-in-out infinite`}
					/>
					<Box
						position="absolute"
						bottom="10%"
						right="10%"
						w="400px"
						h="400px"
						borderRadius="full"
						bg="blue.200"
						opacity="0.2"
						filter="blur(60px)"
						animation={`${float} 8s ease-in-out infinite`}
					/>

					<Container maxW="container.lg" position="relative" zIndex="1">
						<VStack spacing={8} textAlign="center">
							{/* Animated Icon Section */}
							<Flex 
								position="relative"
								justify="center"
								align="center"
								animation={`${pulse} 2s ease-in-out infinite`}
							>
								<Box
									position="absolute"
									w="200px"
									h="200px"
									borderRadius="full"
									bgGradient="linear(to-r, purple.400, pink.400)"
									opacity="0.3"
									filter="blur(40px)"
								/>
								<Icon 
									as={FaTools} 
									w="120px" 
									h="120px" 
									color="purple.500"
									animation={`${rotate} 10s linear infinite`}
									zIndex="2"
								/>
							</Flex>

							{/* Main Content Card */}
							<VStack 
								spacing={6} 
								p={10} 
								bg="white" 
								borderRadius="2xl" 
								shadow="2xl"
								maxW="600px"
								w="full"
								backdropFilter="blur(10px)"
								border="1px solid"
								borderColor="gray.200"
							>
								<Badge 
									colorScheme="orange" 
									fontSize="md" 
									px={4} 
									py={2} 
									borderRadius="full"
									animation={`${pulse} 1.5s ease-in-out infinite`}
								>
									<HStack spacing={2}>
										<Icon as={FaExclamationTriangle} />
										<Text>Under Maintenance</Text>
									</HStack>
								</Badge>

								<Heading 
									size="2xl" 
									bgGradient="linear(to-r, purple.600, pink.600)"
									bgClip="text"
									fontWeight="extrabold"
								>
									Oops! We Hit a Snag
								</Heading>
								
								<Text fontSize="xl" color="gray.600" fontWeight="medium">
									🚧 Our digital construction crew is on it! 🚧
								</Text>

								<Text fontSize="md" color="gray.500" maxW="md">
									Something unexpected happened, but don&apos;t worry! Our team of expert developers 
									is already working to fix this issue. Please try again in a moment.
								</Text>

								{/* Action Buttons */}
								<HStack spacing={4} pt={4}>
									<Button
										leftIcon={<FaHome />}
										colorScheme="purple"
										size="lg"
										onClick={this.handleReset}
										_hover={{ transform: "translateY(-2px)", shadow: "lg" }}
										transition="all 0.3s"
									>
										Go Home
									</Button>
									<Button
										leftIcon={<FaRedo />}
										variant="outline"
										colorScheme="purple"
										size="lg"
										onClick={this.handleRefresh}
										_hover={{ transform: "translateY(-2px)", shadow: "lg" }}
										transition="all 0.3s"
									>
										Refresh
									</Button>
								</HStack>

								{/* Error Details (Dev Mode Only) */}
								{import.meta.env.DEV && this.state.error && (
									<Box 
										mt={6} 
										p={6} 
										bg="red.50" 
										borderRadius="xl" 
										w="full" 
										textAlign="left"
										fontSize="sm"
										fontFamily="monospace"
										color="red.700"
										maxH="250px"
										overflowY="auto"
										border="2px solid"
										borderColor="red.200"
										css={{
											'&::-webkit-scrollbar': {
												width: '8px',
											},
											'&::-webkit-scrollbar-track': {
												background: '#FED7D7',
												borderRadius: '10px',
											},
											'&::-webkit-scrollbar-thumb': {
												background: '#FC8181',
												borderRadius: '10px',
											},
										}}
									>
										<HStack mb={3}>
											<Icon as={FaExclamationTriangle} color="red.500" />
											<Text fontWeight="bold" fontSize="md">Error Details (Dev Mode):</Text>
										</HStack>
										<Text mb={2} p={2} bg="white" borderRadius="md">
											{this.state.error.toString()}
										</Text>
										{this.state.errorInfo && (
											<Text 
												mt={2} 
												fontSize="xs" 
												p={2} 
												bg="white" 
												borderRadius="md"
												whiteSpace="pre-wrap"
											>
												{this.state.errorInfo.componentStack}
											</Text>
										)}
									</Box>
								)}
							</VStack>

							{/* Footer Message */}
							<Text 
								fontSize="sm" 
								color="gray.500"
								fontStyle="italic"
							>
								💡 Tip: If the problem persists, try clearing your browser cache
							</Text>
						</VStack>
					</Container>
				</Box>
			);
		}

		return this.props.children;
	}
}

export default ErrorBoundary;
