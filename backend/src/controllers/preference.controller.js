const pool = require("../config/db");

// Lấy sở thích và kỹ năng của học sinh
const getPreferences = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT interest_tags, skill_tags, updated_at
             FROM student_preferences
             WHERE user_id = $1`,
            [req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.json({
                success: true,
                data: {
                    interest_tags: [],
                    skill_tags: []
                }
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Get preferences error:", error);
        res.status(500).json({
            success: false,
            message: "Không thể lấy thông tin sở thích"
        });
    }
};

// Lưu sở thích và kỹ năng của học sinh
const savePreferences = async (req, res) => {
    try {
        const { interest_tags, skill_tags } = req.body;

        if (!Array.isArray(interest_tags) || !Array.isArray(skill_tags)) {
            return res.status(400).json({
                success: false,
                message: "interest_tags và skill_tags phải là mảng"
            });
        }

        if (interest_tags.length > 20 || skill_tags.length > 20) {
            return res.status(400).json({
                success: false,
                message: "Mỗi nhóm chỉ được chọn tối đa 20 mục"
            });
        }

        const normalizeTags = (tags) =>
            [...new Set(
                tags
                    .filter(tag => typeof tag === "string")
                    .map(tag => tag.trim().toLowerCase())
                    .filter(tag => tag.length > 0)
            )];

        const interests = normalizeTags(interest_tags);
        const skills = normalizeTags(skill_tags);

        if (interests.length !== interest_tags.length ||
            skills.length !== skill_tags.length) {
            return res.status(400).json({
                success: false,
                message: "Dữ liệu chứa giá trị không hợp lệ hoặc bị trùng"
            });
        }

        const result = await pool.query(
            `INSERT INTO student_preferences
                (user_id, interest_tags, skill_tags, updated_at)
             VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
             ON CONFLICT (user_id)
             DO UPDATE SET
                interest_tags = EXCLUDED.interest_tags,
                skill_tags = EXCLUDED.skill_tags,
                updated_at = CURRENT_TIMESTAMP
             RETURNING interest_tags, skill_tags, updated_at`,
            [req.user.user_id, interests, skills]
        );

        res.json({
            success: true,
            message: "Lưu sở thích và kỹ năng thành công",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Save preferences error:", error);
        res.status(500).json({
            success: false,
            message: "Không thể lưu sở thích và kỹ năng"
        });
    }
};

module.exports = {
    getPreferences,
    savePreferences
};