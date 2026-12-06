const {
    getRecommendations
} = require("../services/recommendation.service");

const recommendMajors = async (req, res) => {
    try {
        const recommendations = await getRecommendations(
            req.user.user_id
        );

        res.json({
            success: true,
            message: "Gợi ý ngành học thành công",
            total: recommendations.length,
            data: recommendations
        });
    } catch (error) {
        console.error("Recommendation error:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    recommendMajors
};