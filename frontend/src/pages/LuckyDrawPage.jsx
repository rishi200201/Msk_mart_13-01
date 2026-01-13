import { Box } from "@chakra-ui/react";
import LuckyDraw from "../components/LuckyDraw";

const LuckyDrawPage = () => {
	return (
		<Box minH="100vh" bg="gray.900">
			<LuckyDraw />
		</Box>
	);
};

export default LuckyDrawPage;
