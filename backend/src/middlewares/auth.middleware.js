const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập' });
    }
    try {
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        const { rows } = await pool.query(`
            SELECT u.is_active, r.role_name
            FROM users u JOIN roles r ON r.role_id=u.role_id
            WHERE u.user_id=$1
        `, [decoded.user_id]);
        if (!rows.length || !rows[0].is_active) {
            return res.status(401).json({ success: false, message: 'Tài khoản không tồn tại hoặc đã bị khóa.' });
        }
        req.user = { ...decoded, role: rows[0].role_name };
        return next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token không hợp lệ hoặc đã hết hạn' });
        }
        console.error('Token verification error:', error);
        return res.status(500).json({ success: false, message: 'Không thể xác thực tài khoản.' });
    }
};

const authorizeRoles = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ success: false, message: 'Bạn không có quyền truy cập' });
    }
    return next();
};

module.exports = { verifyToken, authorizeRoles };
