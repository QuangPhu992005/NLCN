
const pool = require("../config/db");

// Lấy danh sách điểm của học sinh
const getScores = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                s.score_id,
                sub.subject_id,
                sub.subject_code,
                sub.subject_name,
                s.score,
                s.academic_year
             FROM student_scores s
             JOIN subjects sub
                ON s.subject_id = sub.subject_id
             WHERE s.user_id = $1
             ORDER BY sub.subject_id`,
            [req.user.user_id]
        );

        res.json({
            success: true,
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Lỗi lấy điểm học sinh"
        });
    }
};

// Thêm hoặc cập nhật điểm
const saveScores = async (req, res) => {
    try {
        const { scores, academic_year } = req.body;

        if (!Array.isArray(scores) || scores.length === 0 || !academic_year) {
            return res.status(400).json({
                success: false,
                message: "Dữ liệu điểm không hợp lệ"
            });
        }

        for (const item of scores) {
            const score = Number(item.score);

            if (
                !Number.isInteger(Number(item.subject_id)) ||
                !Number.isFinite(score) ||
                score < 0 ||
                score > 10
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Mã môn học hoặc điểm không hợp lệ"
                });
            }
        }

        const subjectIds = scores.map(item => Number(item.subject_id));

        if (new Set(subjectIds).size !== subjectIds.length) {
            return res.status(400).json({
                success: false,
                message: "Không được nhập trùng môn học"
            });
        }

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            for (const item of scores) {
                await client.query(
                    `INSERT INTO student_scores
                        (user_id, subject_id, score, academic_year)
                     VALUES ($1, $2, $3, $4)
                     ON CONFLICT (user_id, subject_id, academic_year)
                     DO UPDATE SET
                        score = EXCLUDED.score,
                        updated_at = CURRENT_TIMESTAMP`,
                    [
                        req.user.user_id,
                        Number(item.subject_id),
                        Number(item.score),
                        academic_year
                    ]
                );
            }

            await client.query("COMMIT");

            res.json({
                success: true,
                message: "Lưu điểm thành công",
                total: scores.length
            });
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Lỗi lưu điểm học sinh"
        });
    }
};

module.exports = { getScores, saveScores };
