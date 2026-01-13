import {
	Box,
	HStack,
	VStack,
	Text,
	Avatar,
	Badge,
	Button,
	IconButton,
	Image,
	Flex,
	useToast,
	Modal,
	ModalOverlay,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalCloseButton,
	useDisclosure,
	SimpleGrid,
} from "@chakra-ui/react";
import { FiThumbsUp, FiEdit, FiTrash2, FiShield } from "react-icons/fi";
import { useState } from "react";
import { motion } from "framer-motion";
import RatingStars from "./RatingStars";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const MotionBox = motion(Box);

const ReviewCard = ({ review, onUpdate, onDelete, showProductInfo = false }) => {
	const { user } = useAuth();
	const [isHelpful, setIsHelpful] = useState(
		review.helpful?.users?.includes(user?._id) || false
	);
	const [helpfulCount, setHelpfulCount] = useState(review.helpful?.count || 0);
	const [loading, setLoading] = useState(false);
	const { isOpen, onOpen, onClose } = useDisclosure();
	const [selectedImage, setSelectedImage] = useState(null);
	const toast = useToast();

	const isOwner = user && review.user?._id === user._id;
	const isAdmin = user && user.role === "admin";

	const formatDate = (date) => {
		return new Date(date).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const handleMarkHelpful = async () => {
		if (!user) {
			toast({
				title: "Login Required",
				description: "Please login to mark reviews as helpful",
				status: "warning",
				duration: 3000,
			});
			return;
		}

		setLoading(true);
		try {
			const response = await api.reviews.markHelpful(review._id);
			if (response.data.success) {
				setIsHelpful(response.data.data.isHelpful);
				setHelpfulCount(response.data.data.helpfulCount);
				toast({
					title: "Success",
					description: response.data.message,
					status: "success",
					duration: 2000,
				});
			}
		} catch (error) {
			toast({
				title: "Error",
				description: error.response?.data?.message || "Failed to update helpful status",
				status: "error",
				duration: 3000,
			});
		} finally {
			setLoading(false);
		}
	};

	const handleDelete = async () => {
		if (!window.confirm("Are you sure you want to delete this review?")) {
			return;
		}

		setLoading(true);
		try {
			const response = await api.reviews.delete(review._id);
			if (response.data.success) {
				toast({
					title: "Success",
					description: "Review deleted successfully",
					status: "success",
					duration: 2000,
				});
				if (onDelete) onDelete(review._id);
			}
		} catch (error) {
			toast({
				title: "Error",
				description: error.response?.data?.message || "Failed to delete review",
				status: "error",
				duration: 3000,
			});
		} finally {
			setLoading(false);
		}
	};

	const openImageModal = (image) => {
		setSelectedImage(image);
		onOpen();
	};

	return (
		<>
			<MotionBox
				bg="gray.800"
				borderRadius="lg"
				border="1px"
				borderColor="gray.700"
				p={4}
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.3 }}
				_hover={{
					borderColor: "purple.500",
					boxShadow: "0 4px 20px rgba(139, 92, 246, 0.1)",
				}}
			>
				<VStack align="stretch" spacing={3}>
					{/* Header */}
					<Flex justify="space-between" align="start">
						<HStack spacing={2}>
							<Avatar
								size="sm"
								name={review.user?.name || "User"}
								bg="purple.500"
							/>
							<VStack align="start" spacing={0}>
								<HStack spacing={2}>
									<Text color="white" fontWeight="600" fontSize="sm">
										{review.user?.name || "Anonymous"}
									</Text>
									{review.verifiedPurchase && (
										<Badge
											colorScheme="green"
											fontSize="xs"
											px={1.5}
											py={0.5}
											borderRadius="md"
											display="flex"
											alignItems="center"
											gap={1}
										>
											<FiShield size={8} />
											Verified
										</Badge>
									)}
								</HStack>
								<Text color="gray.500" fontSize="xs">
									{formatDate(review.createdAt)}
								</Text>
							</VStack>
						</HStack>

						{(isOwner || isAdmin) && (
							<HStack spacing={1}>
								{isOwner && (
									<IconButton
										icon={<FiEdit />}
										size="xs"
										variant="ghost"
										colorScheme="blue"
										onClick={() => onUpdate && onUpdate(review)}
										aria-label="Edit review"
									/>
								)}
								<IconButton
									icon={<FiTrash2 />}
									size="xs"
									variant="ghost"
									colorScheme="red"
									onClick={handleDelete}
									isLoading={loading}
									aria-label="Delete review"
								/>
							</HStack>
						)}
					</Flex>

					{/* Product Info (if applicable) */}
					{showProductInfo && review.product && (
						<HStack
							p={2}
							bg="gray.900"
							borderRadius="md"
							spacing={2}
						>
							<Image
								src={review.product.image}
								alt={review.product.name}
								boxSize="40px"
								objectFit="cover"
								borderRadius="md"
							/>
							<Box flex={1}>
								<Text color="white" fontWeight="600" fontSize="xs" noOfLines={1}>
									{review.product.name}
								</Text>
								<Text color="gray.400" fontSize="xs">
									${review.product.price}
								</Text>
							</Box>
						</HStack>
					)}

					{/* Rating */}
					<RatingStars rating={review.rating} size="sm" showNumber={false} />

					{/* Title */}
					<Text color="white" fontWeight="600" fontSize="md">
						{review.title}
					</Text>

					{/* Comment */}
					<Text color="gray.300" fontSize="sm" lineHeight="1.5">
						{review.comment}
					</Text>

					{/* Images */}
					{review.images && review.images.length > 0 && (
						<SimpleGrid columns={{ base: 2, md: 4 }} spacing={2}>
							{review.images.map((image, index) => (
								<Box
									key={index}
									cursor="pointer"
									onClick={() => openImageModal(image)}
									_hover={{ transform: "scale(1.05)" }}
									transition="transform 0.2s"
								>
									<Image
										src={image}
										alt={`Review image ${index + 1}`}
										borderRadius="md"
										objectFit="cover"
										h="60px"
										w="100%"
									/>
								</Box>
							))}
						</SimpleGrid>
					)}

					{/* Admin Response */}
					{review.adminResponse && (
						<Box
							bg="blue.900"
							borderLeft="3px"
							borderColor="blue.400"
							p={3}
							borderRadius="md"
						>
							<HStack spacing={2} mb={1}>
								<Badge colorScheme="blue" fontSize="xs">
									Admin Response
								</Badge>
								<Text color="gray.400" fontSize="xs">
									{formatDate(review.adminResponse.respondedAt)}
								</Text>
							</HStack>
							<Text color="gray.200" fontSize="xs">
								{review.adminResponse.comment}
							</Text>
						</Box>
					)}

					{/* Footer Actions */}
					<Flex justify="space-between" align="center" pt={1}>
						<Button
							leftIcon={<FiThumbsUp />}
							size="xs"
							variant={isHelpful ? "solid" : "ghost"}
							colorScheme="purple"
							onClick={handleMarkHelpful}
							isLoading={loading}
							isDisabled={!user}
						>
							Helpful ({helpfulCount})
						</Button>

						{review.updatedAt && review.updatedAt !== review.createdAt && (
							<Text color="gray.500" fontSize="xs" fontStyle="italic">
								Edited
							</Text>
						)}
					</Flex>
				</VStack>
			</MotionBox>

			{/* Image Modal */}
			<Modal isOpen={isOpen} onClose={onClose} size="xl">
				<ModalOverlay bg="blackAlpha.800" />
				<ModalContent bg="gray.800" borderRadius="xl">
					<ModalHeader color="white">Review Image</ModalHeader>
					<ModalCloseButton color="white" />
					<ModalBody pb={6}>
						{selectedImage && (
							<Image
								src={selectedImage}
								alt="Review image"
								borderRadius="lg"
								w="100%"
								objectFit="contain"
							/>
						)}
					</ModalBody>
				</ModalContent>
			</Modal>
		</>
	);
};

export default ReviewCard;
