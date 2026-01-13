import { HStack, Icon, Text, Box } from "@chakra-ui/react";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";

const RatingStars = ({ 
	rating = 0, 
	maxRating = 5, 
	size = "md", 
	showNumber = true,
	count,
	interactive = false,
	onRatingChange,
	hoverRating,
	onHoverChange
}) => {
	const sizeMap = {
		sm: 4,
		md: 5,
		lg: 6,
		xl: 8,
	};

	const iconSize = sizeMap[size] || 5;

	const renderStar = (index) => {
		const starValue = index + 1;
		let StarIcon;
		let color = "gray.400";

		const currentRating = interactive && hoverRating !== null ? hoverRating : rating;

		if (currentRating >= starValue) {
			StarIcon = FaStar;
			color = "yellow.400";
		} else if (currentRating >= starValue - 0.5) {
			StarIcon = FaStarHalfAlt;
			color = "yellow.400";
		} else {
			StarIcon = FaRegStar;
		}

		return (
			<Box
				key={index}
				cursor={interactive ? "pointer" : "default"}
				onClick={() => interactive && onRatingChange && onRatingChange(starValue)}
				onMouseEnter={() => interactive && onHoverChange && onHoverChange(starValue)}
				onMouseLeave={() => interactive && onHoverChange && onHoverChange(null)}
				transition="all 0.2s"
				_hover={interactive ? { transform: "scale(1.1)" } : {}}
			>
				<Icon as={StarIcon} color={color} boxSize={iconSize} />
			</Box>
		);
	};

	return (
		<HStack spacing={1}>
			{[...Array(maxRating)].map((_, index) => renderStar(index))}
			{showNumber && (
				<Text fontSize={size} color="gray.300" fontWeight="600" ml={2}>
					{rating.toFixed(1)}
					{count !== undefined && (
						<Text as="span" color="gray.500" fontWeight="400">
							{" "}({count})
						</Text>
					)}
				</Text>
			)}
		</HStack>
	);
};

export default RatingStars;
