const pool = require('../config/db');

function isHttpUrl(value) {
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch { return false; }
}

const getSummary = async (_req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT
              (SELECT COUNT(*)::int FROM users) AS total_users,
              (SELECT COUNT(*)::int FROM users u JOIN roles r USING(role_id) WHERE r.role_name='student' AND u.is_active) AS active_students,
              (SELECT COUNT(*)::int FROM student_profiles) AS student_profiles,
              (SELECT COUNT(*)::int FROM majors WHERE is_active) AS total_majors,
              (SELECT COUNT(*)::int FROM university_programs) AS total_programs,
              (SELECT COUNT(*)::int FROM program_admission_records WHERE admission_year=2026) AS scores_2026,
              (SELECT MAX(last_verified)::text FROM university_programs) AS last_catalog_update
        `);
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error('Admin summary error:', error);
        res.status(500).json({ success: false, message: 'Không thể tải thống kê quản trị.' });
    }
};

const listPrograms = async (_req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT p.program_code, p.program_name, p.catalog_year, p.program_type,
                   p.study_location, p.quota, p.combinations_by_method, p.official_url,
                   p.last_verified, m.major_id, m.major_code, m.major_name, m.major_group,
                   m.description AS major_description, m.interest_tags, m.skill_tags, m.is_active AS major_active,
                   a.admission_year, a.cutoff_score, a.method AS admission_method,
                   a.score_note, a.source_url AS score_source_url
            FROM university_programs p
            JOIN majors m ON m.major_id=p.major_id
            LEFT JOIN LATERAL (
              SELECT admission_year, cutoff_score, method, score_note, source_url
              FROM program_admission_records
              WHERE program_code=p.program_code
              ORDER BY admission_year DESC LIMIT 1
            ) a ON TRUE
            ORDER BY m.major_name, p.program_code
        `);
        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        console.error('Admin programs error:', error);
        res.status(500).json({ success: false, message: 'Không thể tải danh mục chương trình.' });
    }
};

const listMajors = async (_req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT major_id,major_code,major_name,major_group,description,interest_tags,skill_tags,is_active
            FROM majors ORDER BY major_name
        `);
        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        console.error('Admin majors error:', error);
        res.status(500).json({ success: false, message: 'Không thể tải danh sách ngành.' });
    }
};

const updateMajor = async (req, res) => {
    const majorId = Number(req.params.majorId);
    const { major_name, major_group, description, interest_tags, skill_tags } = req.body;
    const allowedInterests = new Set(['investigative','artistic','social','enterprising','realistic','conventional']);
    const allowedSkills = new Set(['analysis','communication','creativity','technology','organization']);
    const validTags = (tags, allowed) => Array.isArray(tags) && tags.length <= 10 && tags.every(tag => typeof tag === 'string' && allowed.has(tag));
    if (!Number.isInteger(majorId) || majorId < 1 || !major_name?.trim() || major_name.trim().length > 150 ||
        typeof major_group !== 'string' || major_group.length > 100 || typeof description !== 'string' || description.length > 1500 ||
        !validTags(interest_tags, allowedInterests) || !validTags(skill_tags, allowedSkills)) {
        return res.status(400).json({ success: false, message: 'Thông tin ngành hoặc nhãn gợi ý chưa hợp lệ.' });
    }
    try {
        const { rows } = await pool.query(`
            UPDATE majors SET major_name=$2,major_group=$3,description=$4,interest_tags=$5,skill_tags=$6
            WHERE major_id=$1 RETURNING major_id,major_code,major_name,major_group,description,interest_tags,skill_tags,is_active
        `, [majorId, major_name.trim(), major_group.trim(), description.trim(), interest_tags, skill_tags]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Không tìm thấy ngành.' });
        res.json({ success: true, message: 'Đã cập nhật thông tin ngành.', data: rows[0] });
    } catch (error) {
        console.error('Admin update major error:', error);
        res.status(500).json({ success: false, message: 'Không thể cập nhật thông tin ngành.' });
    }
};

const setMajorStatus = async (req, res) => {
    const majorId = Number(req.params.majorId);
    if (!Number.isInteger(majorId) || majorId < 1 || typeof req.body.is_active !== 'boolean') {
        return res.status(400).json({ success: false, message: 'Trạng thái ngành không hợp lệ.' });
    }
    try {
        const { rows } = await pool.query(`UPDATE majors SET is_active=$2 WHERE major_id=$1 RETURNING major_id,is_active`, [majorId, req.body.is_active]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Không tìm thấy ngành.' });
        res.json({ success: true, message: req.body.is_active ? 'Đã hiện lại ngành.' : 'Đã ẩn ngành khỏi thư viện và gợi ý.', data: rows[0] });
    } catch (error) {
        console.error('Admin major status error:', error);
        res.status(500).json({ success: false, message: 'Không thể cập nhật trạng thái ngành.' });
    }
};

const createProgram = async (req, res) => {
    const {
        program_code, program_name, catalog_year, program_type, study_location, quota,
        combinations_by_method, official_url, major_code, major_name, major_group,
        description, interest_tags, skill_tags, subject_weights,
        admission_year, method, cutoff_score, score_note, source_url,
    } = req.body;
    const validTypes = ['Đại trà','Chất lượng cao','Tiên tiến'];
    const validCombinations = combinations_by_method && typeof combinations_by_method === 'object' && !Array.isArray(combinations_by_method) &&
        Object.entries(combinations_by_method).every(([key, codes]) => key.trim() && key.length <= 80 && Array.isArray(codes) && codes.every(code => typeof code === 'string' && /^[A-Z0-9]{2,8}$/.test(code)));
    if (typeof program_code !== 'string' || !/^\d{7,8}[A-Z]?$/.test(program_code) ||
        !program_name?.trim() || program_name.trim().length > 200 ||
        !Number.isInteger(Number(catalog_year)) || Number(catalog_year) < 2000 || Number(catalog_year) > 2100 ||
        !validTypes.includes(program_type) || !study_location?.trim() || study_location.length > 250 ||
        !Number.isInteger(Number(quota)) || Number(quota) < 0 || Number(quota) > 10000 ||
        !validCombinations || !isHttpUrl(official_url) ||
        typeof major_code !== 'string' || !/^CTU-[0-9]{7,8}$/.test(major_code) ||
        !major_name?.trim() || major_name.trim().length > 150 || typeof major_group !== 'string' || major_group.length > 100 ||
        typeof description !== 'string' || description.length > 1500 ||
        !Array.isArray(interest_tags) || interest_tags.length > 10 || !Array.isArray(skill_tags) || skill_tags.length > 10 ||
        !subject_weights || typeof subject_weights !== 'object' || Array.isArray(subject_weights)) {
        return res.status(400).json({ success: false, message: 'Thông tin ngành hoặc chương trình chưa hợp lệ.' });
    }
    const allowedInterests = new Set(['investigative','artistic','social','enterprising','realistic','conventional']);
    const allowedSkills = new Set(['analysis','communication','creativity','technology','organization']);
    if (interest_tags.some(tag => !allowedInterests.has(tag)) || skill_tags.some(tag => !allowedSkills.has(tag)) ||
        Object.entries(subject_weights).some(([code, weight]) => !/^[A-Z_]{2,20}$/.test(code) || !Number.isFinite(Number(weight)) || Number(weight) < 0.1 || Number(weight) > 1.5)) {
        return res.status(400).json({ success: false, message: 'Nhãn hoặc trọng số môn học chưa hợp lệ.' });
    }
    if (Object.keys(subject_weights).length) {
        const knownSubjects = await pool.query('SELECT subject_code FROM subjects WHERE subject_code=ANY($1::text[])', [Object.keys(subject_weights)]);
        if (knownSubjects.rowCount !== Object.keys(subject_weights).length) {
            return res.status(400).json({ success: false, message: 'Có mã môn học chưa được khai báo trong hệ thống.' });
        }
    }
    const hasScore = cutoff_score !== '' && cutoff_score != null;
    if (hasScore && (!Number.isInteger(Number(admission_year)) || Number(admission_year) < 2000 || Number(admission_year) > 2100 ||
        !Number.isFinite(Number(cutoff_score)) || Number(cutoff_score) < 0 || Number(cutoff_score) > 30 ||
        !method?.trim() || !isHttpUrl(source_url))) {
        return res.status(400).json({ success: false, message: 'Điểm chuẩn hoặc nguồn điểm chưa hợp lệ.' });
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        let { rows: majors } = await client.query('SELECT major_id FROM majors WHERE major_code=$1 FOR UPDATE', [major_code]);
        let majorId;
        if (majors.length) {
            majorId = majors[0].major_id;
        } else {
            const createdMajor = await client.query(`
                INSERT INTO majors(major_code,major_name,major_group,description,interest_tags,skill_tags)
                VALUES($1,$2,$3,$4,$5,$6) RETURNING major_id
            `, [major_code, major_name.trim(), major_group.trim(), description.trim(), interest_tags, skill_tags]);
            majorId = createdMajor.rows[0].major_id;
        }
        const program = await client.query(`
            INSERT INTO university_programs(program_code,major_id,institution,program_name,catalog_year,program_type,study_location,quota,combinations_by_method,official_url,last_verified)
            VALUES($1,$2,'Đại học Cần Thơ',$3,$4,$5,$6,$7,$8::jsonb,$9,CURRENT_DATE)
            ON CONFLICT(program_code) DO NOTHING
            RETURNING program_code
        `, [program_code, majorId, program_name.trim(), Number(catalog_year), program_type, study_location.trim(), Number(quota), JSON.stringify(combinations_by_method), official_url.trim()]);
        if (!program.rows.length) {
            await client.query('ROLLBACK');
            return res.status(409).json({ success: false, message: 'Mã chương trình đã tồn tại.' });
        }
        for (const [subjectCode, weight] of Object.entries(subject_weights)) {
            await client.query(`
                INSERT INTO major_subject_weights(major_id,subject_id,weight)
                SELECT $1,subject_id,$3 FROM subjects WHERE subject_code=$2
                ON CONFLICT(major_id,subject_id) DO NOTHING
            `, [majorId, subjectCode, Number(weight)]);
        }
        if (hasScore) {
            await client.query(`
                INSERT INTO program_admission_records(program_code,admission_year,method,cutoff_score,score_note,source_url)
                VALUES($1,$2,$3,$4,$5,$6)
            `, [program_code, Number(admission_year), method.trim(), Number(cutoff_score), score_note?.trim() || null, source_url.trim()]);
        }
        await client.query('COMMIT');
        res.status(201).json({ success: true, message: 'Đã thêm chương trình.', data: { program_code, major_id: majorId } });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Admin create program error:', error);
        res.status(500).json({ success: false, message: 'Không thể thêm chương trình.' });
    } finally { client.release(); }
};

const updateProgram = async (req, res) => {
    const { programCode } = req.params;
    const { program_name, program_type, study_location, quota, combinations_by_method, official_url } = req.body;
    const validTypes = ['Đại trà', 'Chất lượng cao', 'Tiên tiến'];
    if (!program_name?.trim() || program_name.trim().length > 200 ||
        !validTypes.includes(program_type) || !study_location?.trim() || study_location.trim().length > 250 ||
        !Number.isInteger(Number(quota)) || Number(quota) < 0 || Number(quota) > 10000 ||
        !combinations_by_method || typeof combinations_by_method !== 'object' || Array.isArray(combinations_by_method) ||
        !isHttpUrl(official_url)) {
        return res.status(400).json({ success: false, message: 'Thông tin chương trình không hợp lệ.' });
    }
    const validCombinations = Object.entries(combinations_by_method).every(([method, codes]) =>
        method.trim().length > 0 && method.length <= 80 && Array.isArray(codes) &&
        codes.every(code => typeof code === 'string' && /^[A-Z0-9]{2,8}$/.test(code))
    );
    if (!validCombinations) return res.status(400).json({ success: false, message: 'Tổ hợp xét tuyển phải là danh sách mã hợp lệ.' });

    try {
        const { rows } = await pool.query(`
            UPDATE university_programs SET program_name=$2, program_type=$3, study_location=$4,
              quota=$5, combinations_by_method=$6::jsonb, official_url=$7, last_verified=CURRENT_DATE
            WHERE program_code=$1
            RETURNING program_code, program_name, program_type, study_location, quota,
                      combinations_by_method, official_url, last_verified
        `, [programCode, program_name.trim(), program_type, study_location.trim(), Number(quota), JSON.stringify(combinations_by_method), official_url.trim()]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Không tìm thấy chương trình.' });
        res.json({ success: true, message: 'Đã cập nhật chương trình.', data: rows[0] });
    } catch (error) {
        console.error('Admin update program error:', error);
        res.status(500).json({ success: false, message: 'Không thể cập nhật chương trình.' });
    }
};

const upsertAdmission = async (req, res) => {
    const { programCode } = req.params;
    const { admission_year, method, cutoff_score, score_note, source_url } = req.body;
    const year = Number(admission_year);
    const score = Number(cutoff_score);
    if (!Number.isInteger(year) || year < 2000 || year > 2100 ||
        typeof method !== 'string' || !method.trim() || method.trim().length > 200 ||
        !Number.isFinite(score) || score < 0 || score > 30 ||
        (score_note != null && (typeof score_note !== 'string' || score_note.length > 1000)) ||
        !isHttpUrl(source_url)) {
        return res.status(400).json({ success: false, message: 'Thông tin điểm chuẩn hoặc nguồn chưa hợp lệ.' });
    }
    try {
        const { rows } = await pool.query(`
            INSERT INTO program_admission_records(program_code,admission_year,method,cutoff_score,score_note,source_url)
            SELECT p.program_code,$2,$3,$4,$5,$6 FROM university_programs p WHERE p.program_code=$1
            ON CONFLICT(program_code,admission_year,method) DO UPDATE SET
              cutoff_score=EXCLUDED.cutoff_score, score_note=EXCLUDED.score_note, source_url=EXCLUDED.source_url
            RETURNING program_code, admission_year, method, cutoff_score, score_note, source_url
        `, [programCode, year, method.trim(), score, score_note?.trim() || null, source_url.trim()]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Không tìm thấy chương trình.' });
        res.json({ success: true, message: 'Đã lưu điểm chuẩn.', data: rows[0] });
    } catch (error) {
        console.error('Admin admission update error:', error);
        res.status(500).json({ success: false, message: 'Không thể lưu điểm chuẩn.' });
    }
};

const listUsers = async (req, res) => {
    const q = String(req.query.q || '').trim().slice(0, 100);
    try {
        const { rows } = await pool.query(`
            SELECT u.user_id, u.username, u.email, u.full_name, u.is_active, u.created_at, r.role_name
            FROM users u JOIN roles r USING(role_id)
            WHERE ($1='' OR u.username ILIKE '%' || $1 || '%' OR u.email ILIKE '%' || $1 || '%' OR u.full_name ILIKE '%' || $1 || '%')
            ORDER BY u.created_at DESC LIMIT 250
        `, [q]);
        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        console.error('Admin users error:', error);
        res.status(500).json({ success: false, message: 'Không thể tải danh sách tài khoản.' });
    }
};

const setUserStatus = async (req, res) => {
    const userId = Number(req.params.userId);
    const isActive = req.body.is_active;
    if (!Number.isInteger(userId) || userId < 1 || typeof isActive !== 'boolean') {
        return res.status(400).json({ success: false, message: 'Trạng thái tài khoản không hợp lệ.' });
    }
    if (userId === Number(req.user.user_id)) return res.status(400).json({ success: false, message: 'Không thể tự khóa tài khoản đang đăng nhập.' });
    try {
        const { rows } = await pool.query(`
            UPDATE users u SET is_active=$2 FROM roles r
            WHERE u.user_id=$1 AND u.role_id=r.role_id AND r.role_name='student'
            RETURNING u.user_id, u.is_active
        `, [userId, isActive]);
        if (!rows.length) return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản học sinh.' });
        res.json({ success: true, message: isActive ? 'Đã mở khóa tài khoản.' : 'Đã khóa tài khoản.', data: rows[0] });
    } catch (error) {
        console.error('Admin user status error:', error);
        res.status(500).json({ success: false, message: 'Không thể cập nhật trạng thái tài khoản.' });
    }
};

module.exports = {
    getSummary, listPrograms, listMajors, updateMajor, setMajorStatus, createProgram,
    updateProgram, upsertAdmission, listUsers, setUserStatus,
};
