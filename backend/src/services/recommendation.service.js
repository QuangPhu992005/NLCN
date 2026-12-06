const path = require('node:path');
const { spawn } = require('node:child_process');
const pool = require('../config/db');

function runPythonScorer(payload) {
    return new Promise((resolve, reject) => {
        const command = process.env.PYTHON_EXECUTABLE || (process.platform === 'win32' ? 'python' : 'python3');
        const script = path.resolve(__dirname, '../../../algorithm/recommender.py');
        const child = spawn(command, [script], { windowsHide: true, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
        let stdout = '';
        let stderr = '';
        const timeout = setTimeout(() => child.kill(), 8000);
        child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk; });
        child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
        child.on('error', error => { clearTimeout(timeout); reject(new Error(`Không chạy được dịch vụ Python: ${error.message}`)); });
        child.on('close', code => {
            clearTimeout(timeout);
            try {
                const result = JSON.parse(stdout);
                if (code !== 0 || !result.success) return reject(new Error(result.message || stderr || 'Thuật toán gợi ý gặp lỗi.'));
                resolve(result.data);
            } catch {
                reject(new Error(stderr || 'Dịch vụ Python không trả kết quả hợp lệ.'));
            }
        });
        child.stdin.on('error', () => {});
        child.stdin.end(JSON.stringify(payload));
    });
}

async function getRecommendations(userId) {
    const [majorResult, preferenceResult] = await Promise.all([
        pool.query(`SELECT m.major_id, m.major_code, m.major_name, m.major_group,
                           m.description, m.interest_tags, m.skill_tags,
                           s.subject_code, s.subject_name, w.weight, latest.score
                    FROM majors m
                    LEFT JOIN major_subject_weights w ON w.major_id = m.major_id
                    LEFT JOIN subjects s ON s.subject_id = w.subject_id
                    LEFT JOIN LATERAL (
                      SELECT ss.score FROM student_scores ss
                      WHERE ss.user_id = $1 AND ss.subject_id = s.subject_id
                      ORDER BY ss.academic_year DESC, ss.updated_at DESC LIMIT 1
                    ) latest ON TRUE
                    WHERE m.is_active=TRUE
                    ORDER BY m.major_id, s.subject_id`, [userId]),
        pool.query('SELECT interest_tags, skill_tags FROM student_preferences WHERE user_id = $1', [userId]),
    ]);

    if (!preferenceResult.rows.length) throw new Error('Hãy chia sẻ sở thích và thế mạnh trước khi xem gợi ý.');
    const byMajor = new Map();
    for (const row of majorResult.rows) {
        if (!byMajor.has(row.major_id)) byMajor.set(row.major_id, {
            major_id: row.major_id, major_code: row.major_code, major_name: row.major_name,
            major_group: row.major_group, description: row.description,
            interest_tags: row.interest_tags || [], skill_tags: row.skill_tags || [], subjects: [],
        });
        if (row.subject_code) byMajor.get(row.major_id).subjects.push({
            subject_code: row.subject_code, subject_name: row.subject_name,
            weight: Number(row.weight), score: row.score == null ? null : Number(row.score),
        });
    }
    const candidates = [...byMajor.values()];
    if (!candidates.some(major => major.subjects.some(subject => subject.score != null))) {
        throw new Error('Hãy nhập điểm ít nhất một môn học để tạo gợi ý.');
    }
    const data = await runPythonScorer({ preferences: preferenceResult.rows[0], majors: candidates });
    if (!data.length) throw new Error('Chưa có ngành phù hợp với các môn học bạn đã nhập.');
    return data;
}

module.exports = { getRecommendations };
