const pool = require('../config/db');

const getMajors = async (_req, res) => {
    try {
        const result = await pool.query(`SELECT major_id, major_code, major_name, major_group,
            description, interest_tags, skill_tags FROM majors WHERE is_active=TRUE ORDER BY major_name`);
        res.json({ success: true, total: result.rows.length, data: result.rows });
    } catch (error) {
        console.error('Get majors error:', error);
        res.status(500).json({ success: false, message: 'Không thể tải danh sách ngành học.' });
    }
};

const getMajor = async (req, res) => {
    try {
        const [major, universityPrograms] = await Promise.all([
            pool.query(`SELECT m.major_id, m.major_code, m.major_name, m.major_group,
                               m.description, m.interest_tags, m.skill_tags,
                               COALESCE(json_agg(json_build_object('subject_name', s.subject_name, 'weight', w.weight))
                                 FILTER (WHERE s.subject_id IS NOT NULL), '[]') AS subjects
                        FROM majors m
                        LEFT JOIN major_subject_weights w ON w.major_id = m.major_id
                        LEFT JOIN subjects s ON s.subject_id = w.subject_id
                        WHERE m.major_id = $1 AND m.is_active=TRUE AND m.is_active=TRUE AND m.is_active=TRUE
                        GROUP BY m.major_id`, [req.params.id]),
            pool.query(`SELECT p.program_code, p.program_name, p.institution, p.catalog_year,
                               p.program_type, p.study_location, p.quota,
                               p.combinations_by_method, p.official_url, p.last_verified,
                               COALESCE(json_agg(json_build_object(
                                   'admission_year', a.admission_year,
                                   'method', a.method,
                                   'cutoff_score', a.cutoff_score,
                                   'score_note', a.score_note,
                                   'source_url', a.source_url
                               ) ORDER BY a.admission_year DESC)
                               FILTER (WHERE a.admission_id IS NOT NULL), '[]'::json) AS admission_records
                        FROM university_programs p
                        LEFT JOIN program_admission_records a ON a.program_code = p.program_code
                        WHERE p.major_id = $1
                        GROUP BY p.program_code
                        ORDER BY p.program_type, p.program_code`, [req.params.id]),
        ]);
        if (!major.rows.length) return res.status(404).json({ success: false, message: 'Không tìm thấy ngành học.' });
        res.json({ success: true, data: { ...major.rows[0], university_programs: universityPrograms.rows } });
    } catch (error) {
        console.error('Get major detail error:', error);
        res.status(500).json({ success: false, message: 'Không thể tải thông tin ngành học.' });
    }
};

module.exports = { getMajors, getMajor };
