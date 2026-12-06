
const pool = require("../config/db");

// Lấy danh sách môn học
const getSubjects = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                subject_id,
                subject_code,
                subject_name
            FROM subjects
            ORDER BY subject_id ASC
        `);

        res.json({
            success: true,
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error("Get subjects error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve subjects"
        });
    }
};

module.exports = { getSubjects };
