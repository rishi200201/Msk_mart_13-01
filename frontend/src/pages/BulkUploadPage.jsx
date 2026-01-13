import { 
	Box, 
	Button, 
	Container, 
	Heading, 
	useToast, 
	VStack,
	Text,
	Icon,
	Flex,
	Progress,
	List,
	ListItem,
	ListIcon,
	Badge,
	SimpleGrid,
	Alert,
	AlertIcon,
	AlertTitle,
	AlertDescription,
	HStack,
	Accordion,
	AccordionItem,
	AccordionButton,
	AccordionPanel,
	AccordionIcon,
} from "@chakra-ui/react";
import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { 
	FiUploadCloud, 
	FiArrowLeft, 
	FiDownload, 
	FiCheckCircle, 
	FiXCircle,
	FiAlertCircle,
	FiFile,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import axios from "axios";

const MotionBox = motion(Box);

const BulkUploadPage = () => {
	const [file, setFile] = useState(null);
	const [isDragging, setIsDragging] = useState(false);
	const [isUploading, setIsUploading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);
	const [uploadResult, setUploadResult] = useState(null);
	const fileInputRef = useRef(null);
	const toast = useToast();

	const bgColor = "gray.900";
	const textColor = "gray.300";
	const headingColor = "white";

	// Drag and drop handlers
	const handleDragEnter = useCallback((e) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(true);
	}, []);

	const handleDragLeave = useCallback((e) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);
	}, []);

	const handleDragOver = useCallback((e) => {
		e.preventDefault();
		e.stopPropagation();
	}, []);

	const handleFileSelect = useCallback((selectedFile) => {
		const validExtensions = ['csv', 'xlsx', 'xls'];
		const fileExtension = selectedFile.name.split('.').pop().toLowerCase();

		if (!validExtensions.includes(fileExtension)) {
			toast({
				title: "Invalid File Type",
				description: "Please upload a CSV or Excel (.xlsx, .xls) file",
				status: "error",
				duration: 4000,
				isClosable: true,
			});
			return;
		}

		if (selectedFile.size > 5 * 1024 * 1024) {
			toast({
				title: "File Too Large",
				description: "File size must be less than 5MB",
				status: "error",
				duration: 4000,
				isClosable: true,
			});
			return;
		}

		setFile(selectedFile);
		setUploadResult(null);
	}, [toast]);

	const handleDrop = useCallback((e) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);

		const droppedFiles = e.dataTransfer.files;
		if (droppedFiles.length > 0) {
			handleFileSelect(droppedFiles[0]);
		}
	}, [handleFileSelect]);

	const handleFileInputChange = (e) => {
		if (e.target.files.length > 0) {
			handleFileSelect(e.target.files[0]);
		}
	};

	const handleUpload = async () => {
		if (!file) {
			toast({
				title: "No File Selected",
				description: "Please select a file to upload",
				status: "warning",
				duration: 3000,
				isClosable: true,
			});
			return;
		}

		setIsUploading(true);
		setUploadProgress(0);

		const formData = new FormData();
		formData.append('file', file);

		try {
			const response = await axios.post(
				`${import.meta.env.VITE_API_URL}/api/products/bulk-upload`,
				formData,
				{
					headers: {
						'Content-Type': 'multipart/form-data',
					},
					withCredentials: true,
					onUploadProgress: (progressEvent) => {
						const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
						setUploadProgress(progress);
					},
				}
			);

			if (response.data.success) {
				setUploadResult(response.data.data);
				toast({
					title: "Upload Successful",
					description: response.data.message,
					status: "success",
					duration: 5000,
					isClosable: true,
				});
				setFile(null);
			}
		} catch (error) {
			const message = error.response?.data?.message || "Upload failed";
			const errors = error.response?.data?.errors || [];
			
			setUploadResult({
				failed: true,
				errors: errors
			});

			toast({
				title: "Upload Failed",
				description: message,
				status: "error",
				duration: 5000,
				isClosable: true,
			});
		} finally {
			setIsUploading(false);
			setUploadProgress(0);
		}
	};

	const handleDownloadTemplate = async (format = 'csv') => {
		try {
			const response = await axios.get(
				`${import.meta.env.VITE_API_URL}/api/products/bulk-upload/template?format=${format}`,
				{
					withCredentials: true,
					responseType: 'blob',
				}
			);

			const url = window.URL.createObjectURL(new Blob([response.data]));
			const link = document.createElement('a');
			link.href = url;
			link.setAttribute('download', `product_template.${format}`);
			document.body.appendChild(link);
			link.click();
			link.remove();

			toast({
				title: "Template Downloaded",
				description: `Template downloaded as ${format.toUpperCase()} file`,
				status: "success",
				duration: 3000,
				isClosable: true,
			});
		} catch (error) {
			toast({
				title: "Download Failed",
				description: "Failed to download template",
				status: "error",
				duration: 3000,
				isClosable: true,
			});
		}
	};

	return (
		<Box 
			minH="100vh" 
			h="100vh" 
			bg={bgColor} 
			py={6} 
			overflow="hidden"
			position="relative"
			_before={{
				content: '""',
				position: "absolute",
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				bgGradient: "radial(circle at 20% 20%, purple.900 0%, transparent 50%), radial(circle at 80% 80%, blue.900 0%, transparent 50%)",
				opacity: 0.4,
				zIndex: 0,
			}}
		>
			<Container maxW="container.xl" h="full" position="relative" zIndex={1}>
				<MotionBox
					initial={{ opacity: 0, y: 30 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
					h="full"
					display="flex"
					flexDirection="column"
				>
					{/* Header Section */}
					<VStack spacing={4} mb={6}>
						<Flex align="center" justify="space-between" w="full">
							<Link to="/create">
								<Button
									leftIcon={<FiArrowLeft />}
									variant="outline"
									color="purple.300"
									borderColor="purple.500"
									size="sm"
									_hover={{
										bg: "purple.500",
										color: "white",
										transform: "translateX(-2px)",
										borderColor: "purple.400",
									}}
									transition="all 0.2s"
								>
									Back
								</Button>
							</Link>
							<Badge 
								colorScheme="purple" 
								fontSize="xs" 
								px={3} 
								py={1} 
								borderRadius="full"
								variant="subtle"
							>
								Beta
							</Badge>
						</Flex>

						<VStack spacing={3} textAlign="center" w="full">
							<MotionBox
								animate={{
									rotate: [0, 5, -5, 0],
								}}
								transition={{
									duration: 4,
									repeat: Infinity,
									ease: "easeInOut"
								}}
							>
								<Box
									p={5}
									borderRadius="3xl"
									bgGradient="linear(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)"
									color="white"
									boxShadow="0 0 60px rgba(102, 126, 234, 0.5), 0 10px 30px rgba(0,0,0,0.3)"
									position="relative"
									_before={{
										content: '""',
										position: "absolute",
										inset: "-2px",
										borderRadius: "3xl",
										padding: "2px",
										background: "linear-gradient(135deg, #667eea, #764ba2, #f093fb)",
										WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
										WebkitMaskComposite: "xor",
										maskComposite: "exclude",
										opacity: 0.5,
									}}
								>
									<Icon as={FiUploadCloud} boxSize={10} />
								</Box>
							</MotionBox>
							
							<Heading
								fontSize={{ base: "3xl", md: "5xl" }}
								fontWeight="black"
								bgGradient="linear(to-r, #667eea, #764ba2, #f093fb)"
								bgClip="text"
								lineHeight="1.1"
								letterSpacing="-0.03em"
							>
								Bulk Upload
							</Heading>
							
							<Text
								color="gray.400"
								fontSize={{ base: "sm", md: "lg" }}
								fontWeight="500"
								maxW="600px"
							>
								Save time by uploading multiple products at once. 
								<Text as="span" color="purple.300"> Simple, fast, and efficient.</Text>
							</Text>
						</VStack>
					</VStack>

					{/* Main Content Grid - Two Columns */}
					<SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6} flex={1} overflow="hidden">
						{/* Left Column - Instructions and Template */}
						<VStack spacing={5} h="full" justify="center">
							{/* Instructions */}
							<MotionBox
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ duration: 0.5, delay: 0.2 }}
								w="full"
							>
								<Box
									bg="linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)"
									borderRadius="2xl"
									border="1px"
									borderColor="whiteAlpha.200"
									p={6}
									w="full"
									backdropFilter="blur(20px)"
									boxShadow="0 8px 32px rgba(0, 0, 0, 0.3)"
									position="relative"
									overflow="hidden"
									_hover={{
										transform: "translateY(-4px)",
										boxShadow: "0 12px 40px rgba(102, 126, 234, 0.3)",
										borderColor: "purple.400",
									}}
									_before={{
										content: '""',
										position: "absolute",
										top: 0,
										left: 0,
										right: 0,
										height: "3px",
										bgGradient: "linear(to-r, #667eea, #764ba2, #f093fb)",
									}}
									transition="all 0.3s ease"
								>
									<HStack mb={4} spacing={2}>
										<Box
											p={2}
											bg="purple.500"
											borderRadius="lg"
											boxShadow="0 0 20px rgba(147, 51, 234, 0.4)"
										>
											<Icon as={FiAlertCircle} color="white" boxSize={5} />
										</Box>
										<Heading size="md" color={headingColor} fontWeight="bold">
											How It Works
										</Heading>
									</HStack>
									<VStack spacing={3} align="stretch">
										<HStack 
											p={3} 
											bg="whiteAlpha.50" 
											borderRadius="lg"
											_hover={{ bg: "whiteAlpha.100" }}
											transition="all 0.2s"
										>
											<Flex 
												align="center" 
												justify="center" 
												w="8" 
												h="8" 
												borderRadius="full" 
												bg="green.500"
												fontWeight="bold"
												fontSize="sm"
												color="white"
											>
												1
											</Flex>
											<Text color={textColor} fontSize="sm" fontWeight="500">
												Download template below
											</Text>
										</HStack>
										<HStack 
											p={3} 
											bg="whiteAlpha.50" 
											borderRadius="lg"
											_hover={{ bg: "whiteAlpha.100" }}
											transition="all 0.2s"
										>
											<Flex 
												align="center" 
												justify="center" 
												w="8" 
												h="8" 
												borderRadius="full" 
												bg="blue.500"
												fontWeight="bold"
												fontSize="sm"
												color="white"
											>
												2
											</Flex>
											<Text color={textColor} fontSize="sm" fontWeight="500">
												Fill with your product data
											</Text>
										</HStack>
										<HStack 
											p={3} 
											bg="whiteAlpha.50" 
											borderRadius="lg"
											_hover={{ bg: "whiteAlpha.100" }}
											transition="all 0.2s"
										>
											<Flex 
												align="center" 
												justify="center" 
												w="8" 
												h="8" 
												borderRadius="full" 
												bg="purple.500"
												fontWeight="bold"
												fontSize="sm"
												color="white"
											>
												3
											</Flex>
											<Text color={textColor} fontSize="sm" fontWeight="500">
												Upload & watch the magic ✨
											</Text>
										</HStack>
									</VStack>
								</Box>
							</MotionBox>

							{/* Download Templates */}
							<MotionBox
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ duration: 0.5, delay: 0.3 }}
								w="full"
							>
								<Box
									bg="linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)"
									borderRadius="2xl"
									border="1px"
									borderColor="whiteAlpha.200"
									p={6}
									w="full"
									backdropFilter="blur(20px)"
									boxShadow="0 8px 32px rgba(0, 0, 0, 0.3)"
									position="relative"
									overflow="hidden"
									_hover={{
										transform: "translateY(-4px)",
										boxShadow: "0 12px 40px rgba(66, 153, 225, 0.3)",
										borderColor: "blue.400",
									}}
									_before={{
										content: '""',
										position: "absolute",
										top: 0,
										left: 0,
										right: 0,
										height: "3px",
										bgGradient: "linear(to-r, #4299e1, #667eea)",
									}}
									transition="all 0.3s ease"
								>
									<HStack mb={4} spacing={2}>
										<Box
											p={2}
											bg="blue.500"
											borderRadius="lg"
											boxShadow="0 0 20px rgba(66, 153, 225, 0.4)"
										>
											<Icon as={FiDownload} color="white" boxSize={5} />
										</Box>
										<Heading size="md" color={headingColor} fontWeight="bold">
											Get Template
										</Heading>
									</HStack>
									<VStack spacing={3}>
										<Button
											leftIcon={<FiDownload />}
											bgGradient="linear(to-r, #48bb78, #38b2ac)"
											color="white"
											size="lg"
											onClick={() => handleDownloadTemplate('csv')}
											w="full"
											fontWeight="bold"
											boxShadow="0 4px 14px rgba(72, 187, 120, 0.3)"
											_hover={{
												bgGradient: "linear(to-r, #38a169, #319795)",
												transform: "translateY(-2px)",
												boxShadow: "0 8px 25px rgba(72, 187, 120, 0.5)",
											}}
											_active={{ transform: "translateY(0)" }}
											transition="all 0.2s"
										>
											<VStack spacing={0}>
												<Text>CSV Template</Text>
												<Text fontSize="xs" opacity={0.8}>Excel compatible</Text>
											</VStack>
										</Button>
										<Button
											leftIcon={<FiDownload />}
											bgGradient="linear(to-r, #4299e1, #667eea)"
											color="white"
											size="lg"
											onClick={() => handleDownloadTemplate('xlsx')}
											w="full"
											fontWeight="bold"
											boxShadow="0 4px 14px rgba(66, 153, 225, 0.3)"
											_hover={{
												bgGradient: "linear(to-r, #3182ce, #5a67d8)",
												transform: "translateY(-2px)",
												boxShadow: "0 8px 25px rgba(66, 153, 225, 0.5)",
											}}
											_active={{ transform: "translateY(0)" }}
											transition="all 0.2s"
										>
											<VStack spacing={0}>
												<Text>Excel Template</Text>
												<Text fontSize="xs" opacity={0.8}>XLSX format</Text>
											</VStack>
										</Button>
									</VStack>
								</Box>
							</MotionBox>
						</VStack>

						{/* Right Column - Upload Area */}
						<MotionBox
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.5, delay: 0.2 }}
							h="full"
						>
							<Box
								bg="linear-gradient(135deg, rgba(240, 147, 251, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)"
								borderRadius="2xl"
								border="1px"
								borderColor="whiteAlpha.200"
								p={6}
								h="full"
								display="flex"
								flexDirection="column"
								backdropFilter="blur(20px)"
								boxShadow="0 8px 32px rgba(0, 0, 0, 0.3)"
								position="relative"
								overflow="hidden"
								_hover={{
									boxShadow: "0 12px 40px rgba(240, 147, 251, 0.3)",
									borderColor: "pink.400",
								}}
								_before={{
									content: '""',
									position: "absolute",
									top: 0,
									left: 0,
									right: 0,
									height: "3px",
									bgGradient: "linear(to-r, #f093fb, #764ba2)",
								}}
								transition="all 0.3s ease"
							>
								<HStack mb={4} spacing={2}>
									<Box
										p={2}
										bg="pink.500"
										borderRadius="lg"
										boxShadow="0 0 20px rgba(240, 147, 251, 0.4)"
									>
										<Icon as={FiUploadCloud} color="white" boxSize={5} />
									</Box>
									<Heading size="md" color={headingColor} fontWeight="bold">
										Upload Zone
									</Heading>
								</HStack>

								{/* Dropzone */}
								<Box
									onDragEnter={handleDragEnter}
									onDragLeave={handleDragLeave}
									onDragOver={handleDragOver}
									onDrop={handleDrop}
									bg={isDragging ? "rgba(147, 51, 234, 0.2)" : "whiteAlpha.50"}
									borderRadius="xl"
									border="3px dashed"
									borderColor={isDragging ? "purple.400" : "whiteAlpha.300"}
									p={8}
									textAlign="center"
									cursor="pointer"
									transition="all 0.3s"
									flex={1}
									display="flex"
									alignItems="center"
									justifyContent="center"
									position="relative"
									overflow="hidden"
									_hover={{
										borderColor: "purple.400",
										bg: "whiteAlpha.100",
										transform: "scale(1.01)",
									}}
									_before={{
										content: '""',
										position: "absolute",
										inset: 0,
										borderRadius: "xl",
										padding: "3px",
										background: isDragging 
											? "linear-gradient(135deg, #667eea, #764ba2, #f093fb)" 
											: "transparent",
										WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
										WebkitMaskComposite: "xor",
										maskComposite: "exclude",
										opacity: isDragging ? 1 : 0,
										transition: "opacity 0.3s",
									}}
									_after={{
										content: '""',
										position: "absolute",
										top: 0,
										left: "-100%",
										width: "100%",
										height: "100%",
										bgGradient: "linear(to-r, transparent, whiteAlpha.200, transparent)",
										animation: isDragging ? "shimmer 1.5s infinite" : "none",
									}}
									sx={{
										'@keyframes shimmer': {
											'0%': { left: '-100%' },
											'100%': { left: '100%' },
										},
									}}
									onClick={() => fileInputRef.current?.click()}
								>
									<input
										ref={fileInputRef}
										type="file"
										accept=".csv,.xlsx,.xls"
										onChange={handleFileInputChange}
										style={{ display: 'none' }}
									/>
									
									<VStack spacing={4} position="relative" zIndex={1}>
										<MotionBox
											animate={file ? {} : {
												y: [0, -10, 0],
											}}
											transition={{
												duration: 2,
												repeat: Infinity,
												ease: "easeInOut"
											}}
										>
											<Box
												p={5}
												borderRadius="2xl"
												bgGradient={file 
													? "linear(135deg, #48bb78, #38b2ac)" 
													: "linear(135deg, #667eea, #764ba2)"}
												boxShadow={file 
													? "0 0 40px rgba(72, 187, 120, 0.6), 0 10px 30px rgba(0,0,0,0.2)" 
													: "0 0 40px rgba(102, 126, 234, 0.6), 0 10px 30px rgba(0,0,0,0.2)"}
												transition="all 0.5s"
											>
												<Icon 
													as={file ? FiFile : FiUploadCloud} 
													boxSize={16} 
													color="white"
												/>
											</Box>
										</MotionBox>
										
										{file ? (
											<>
												<VStack spacing={2}>
													<Icon as={FiCheckCircle} boxSize={8} color="green.400" />
													<Text fontSize="xl" fontWeight="800" color={headingColor}>
														File Ready!
													</Text>
													<Text fontSize="md" fontWeight="600" color="gray.400" noOfLines={1} maxW="300px">
														{file.name}
													</Text>
													<Badge 
														colorScheme="green" 
														fontSize="md" 
														px={4} 
														py={1} 
														borderRadius="full"
														boxShadow="0 0 15px rgba(72, 187, 120, 0.3)"
													>
														{(file.size / 1024).toFixed(2)} KB
													</Badge>
												</VStack>
												<Button
													size="sm"
													variant="ghost"
													colorScheme="red"
													onClick={(e) => {
														e.stopPropagation();
														setFile(null);
														setUploadResult(null);
													}}
													_hover={{
														bg: "red.500",
														color: "white",
														transform: "scale(1.05)",
													}}
												>
													✕ Remove
												</Button>
											</>
										) : (
											<>
												<VStack spacing={2}>
													<Text fontSize="2xl" fontWeight="800" color={headingColor}>
														Drop Files Here
													</Text>
													<Text color="gray.400" fontSize="md" fontWeight="500">
														or click to browse
													</Text>
												</VStack>
												<HStack spacing={2}>
													<Badge 
														colorScheme="purple" 
														fontSize="sm" 
														px={3} 
														py={1} 
														borderRadius="full"
														boxShadow="0 0 10px rgba(147, 51, 234, 0.3)"
													>
														CSV
													</Badge>
													<Badge 
														colorScheme="blue" 
														fontSize="sm" 
														px={3} 
														py={1} 
														borderRadius="full"
														boxShadow="0 0 10px rgba(66, 153, 225, 0.3)"
													>
														XLSX
													</Badge>
													<Badge 
														colorScheme="cyan" 
														fontSize="sm" 
														px={3} 
														py={1} 
														borderRadius="full"
														boxShadow="0 0 10px rgba(0, 188, 212, 0.3)"
													>
														XLS
													</Badge>
												</HStack>
												<Text fontSize="xs" color="whiteAlpha.600" fontWeight="500">
													📦 Max size: 5MB
												</Text>
											</>
										)}
									</VStack>
								</Box>

								{/* Upload Progress */}
								{isUploading && (
									<Box mt={4}>
										<Flex justify="space-between" mb={2}>
											<Text color={textColor} fontSize="sm" fontWeight="600">
												Uploading...
											</Text>
											<Text color="purple.400" fontSize="sm" fontWeight="700">
												{uploadProgress}%
											</Text>
										</Flex>
										<Progress 
											value={uploadProgress} 
											size="lg" 
											colorScheme="purple" 
											borderRadius="full"
											hasStripe
											isAnimated
											sx={{
												'& > div': {
													bgGradient: 'linear(to-r, blue.400, purple.500, pink.500)',
												}
											}}
										/>
									</Box>
								)}

								{/* Upload Button */}
								<Button
									onClick={handleUpload}
									isLoading={isUploading}
									loadingText="Uploading..."
									bgGradient="linear(to-r, #667eea 0%, #764ba2 50%, #f093fb 100%)"
									color="white"
									size="lg"
									borderRadius="xl"
									fontSize="lg"
									fontWeight="800"
									w="full"
									mt={4}
									py={7}
									isDisabled={!file}
									boxShadow="0 8px 25px rgba(102, 126, 234, 0.4)"
									position="relative"
									overflow="hidden"
									_hover={{
										transform: "translateY(-3px)",
										boxShadow: "0 12px 35px rgba(102, 126, 234, 0.6)",
									}}
									_active={{
										transform: "translateY(-1px)"
									}}
									_disabled={{
										opacity: 0.3,
										cursor: "not-allowed",
										transform: "none",
										boxShadow: "none",
									}}
									_before={{
										content: '""',
										position: "absolute",
										inset: 0,
										bgGradient: "linear(to-r, #764ba2, #f093fb, #667eea)",
										opacity: 0,
										transition: "opacity 0.3s",
									}}
									sx={{
										'&:hover:before': {
											opacity: 1,
										}
									}}
									transition="all 0.3s"
									leftIcon={<Icon as={FiUploadCloud} boxSize={6} />}
								>
									<Text position="relative" zIndex={1}>
										🚀 Upload Products
									</Text>
								</Button>
							</Box>
						</MotionBox>
					</SimpleGrid>

					{/* Upload Result */}
					{uploadResult && (
						<MotionBox
							initial={{ opacity: 0, scale: 0.8, y: 50 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.8, y: 50 }}
							transition={{ duration: 0.4, type: "spring" }}
							position="fixed"
							bottom={6}
							right={6}
							maxW="500px"
							zIndex={1000}
						>
							<Alert
								status={uploadResult.failed ? "error" : "success"}
								variant="solid"
								borderRadius="2xl"
								p={6}
								boxShadow={uploadResult.failed 
									? "0 25px 70px rgba(220, 38, 38, 0.5)" 
									: "0 25px 70px rgba(72, 187, 120, 0.5)"}
								bgGradient={uploadResult.failed 
									? "linear(135deg, #dc2626, #991b1b)" 
									: "linear(135deg, #48bb78, #2f855a)"}
								border="2px"
								borderColor={uploadResult.failed ? "red.300" : "green.300"}
								backdropFilter="blur(10px)"
								position="relative"
								overflow="hidden"
								_before={{
									content: '""',
									position: "absolute",
									top: 0,
									left: "-100%",
									width: "200%",
									height: "100%",
									bgGradient: "linear(to-r, transparent, whiteAlpha.300, transparent)",
									animation: "shimmer 2s infinite",
								}}
								sx={{
									'@keyframes shimmer': {
										'0%': { left: '-100%' },
										'100%': { left: '100%' },
									},
								}}
							>
								<AlertIcon boxSize={8} />
								<Box flex={1}>
									<AlertTitle fontSize="xl" mb={2} fontWeight="black">
										{uploadResult.failed ? "⚠️ Upload Failed" : "🎉 Success!"}
									</AlertTitle>
									<AlertDescription fontSize="sm" fontWeight="500">
										{!uploadResult.failed && (
											<VStack align="start" spacing={1}>
												<Text fontWeight="700" fontSize="md">
													✓ {uploadResult.successful} of {uploadResult.total} products uploaded
												</Text>
												{uploadResult.failed > 0 && (
													<Text color="orange.200" fontWeight="600">
														⚠ {uploadResult.failed} failed validation
													</Text>
												)}
											</VStack>
										)}
										
										{uploadResult.errors && uploadResult.errors.length > 0 && (
											<Accordion allowToggle mt={3}>
												<AccordionItem border="none" bg="whiteAlpha.200" borderRadius="lg">
													<AccordionButton
														_hover={{ bg: "whiteAlpha.300" }}
														borderRadius="lg"
														p={3}
													>
														<HStack flex={1} textAlign="left">
															<Icon as={FiXCircle} />
															<Text fontWeight="800" fontSize="sm">
																View {uploadResult.errors.length} Error{uploadResult.errors.length > 1 ? 's' : ''}
															</Text>
														</HStack>
														<AccordionIcon />
													</AccordionButton>
													<AccordionPanel pb={3} maxH="200px" overflowY="auto" fontSize="xs" mt={2}>
														<List spacing={2}>
															{uploadResult.errors.map((error, index) => (
																<ListItem 
																	key={index} 
																	display="flex" 
																	alignItems="start"
																	bg="whiteAlpha.200"
																	p={2}
																	borderRadius="md"
																>
																	<ListIcon as={FiXCircle} color="red.200" boxSize={4} mt={0.5} />
																	<Text fontWeight="500">{error}</Text>
																</ListItem>
															))}
														</List>
													</AccordionPanel>
												</AccordionItem>
											</Accordion>
										)}
									</AlertDescription>
								</Box>
							</Alert>
						</MotionBox>
					)}
				</MotionBox>
			</Container>
		</Box>
	);
};

export default BulkUploadPage;
