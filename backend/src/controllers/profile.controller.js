
const pool = require("../config/db");

// Lấy hồ sơ học sinh
const getProfile = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT profile_id, user_id, date_of_birth,
                    school_name, grade_level
             FROM student_profiles
             WHERE user_id = $1`,
            [req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Chưa có hồ sơ học sinh"
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Lỗi máy chủ"
        });
    }
};

// Tạo hoặc cập nhật hồ sơ
const saveProfile = async (req, res) => {
    try {
        const { date_of_birth, school_name, grade_level } = req.body;

        if (!school_name || !grade_level) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập trường học và khối lớp"
            });
        }

        const result = await pool.query(
            `INSERT INTO student_profiles
                (user_id, date_of_birth, school_name, grade_level)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id)
             DO UPDATE SET
                date_of_birth = EXCLUDED.date_of_birth,
                school_name = EXCLUDED.school_name,
                grade_level = EXCLUDED.grade_level,
                updated_at = CURRENT_TIMESTAMP
             RETURNING *`,
            [
                req.user.user_id,
                date_of_birth || null,
                school_name,
                grade_level
            ]
        );

        res.json({
            success: true,
            message: "Lưu hồ sơ thành công",
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Lỗi máy chủ"
        });
    }
};

module.exports = { getProfile, saveProfile };
