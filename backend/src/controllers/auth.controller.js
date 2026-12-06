
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
const register = async (req, res) => {
    try {
        const { username, email, password, full_name } = req.body;

        if (!username || !email || !password || !full_name) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu phải có ít nhất 8 ký tự"
            });
        }

        const existingUser = await pool.query(
            "SELECT user_id FROM users WHERE username = $1 OR email = $2",
            [username, email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Username hoặc email đã tồn tại"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const studentRole = await pool.query(
            "SELECT role_id FROM roles WHERE role_name = 'student'"
        );

        if (studentRole.rows.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Chưa cấu hình vai trò student"
            });
        }

        const result = await pool.query(
            `INSERT INTO users
            (username, email, password_hash, full_name, role_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING user_id, username, email, full_name, role_id`,
            [
                username,
                email,
                hashedPassword,
                full_name,
                studentRole.rows[0].role_id
            ]
        );

        res.status(201).json({
            success: true,
            message: "Đăng ký tài khoản thành công",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({
            success: false,
            message: "Lỗi máy chủ"
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        const result = await pool.query(
            `SELECT u.user_id, u.username, u.email,
                    u.password_hash, u.full_name, u.is_active,
                    r.role_name
             FROM users u
             JOIN roles r ON u.role_id = r.role_id
             WHERE u.username = $1 OR u.email = $1`,
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Tài khoản hoặc mật khẩu không chính xác"
            });
        }

        const user = result.rows[0];

        if (!user.is_active) {
            return res.status(403).json({ success: false, message: "Tài khoản này đã bị khóa. Hãy liên hệ quản trị viên." });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Tài khoản hoặc mật khẩu không chính xác"
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                role: user.role_name
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        res.json({
            success: true,
            message: "Đăng nhập thành công",
            token,
            user: {
                user_id: user.user_id,
                username: user.username,
                email: user.email,
                full_name: user.full_name,
                role: user.role_name
            }
        });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            success: false,
            message: "Lỗi máy chủ"
        });
    }
};

module.exports = { register, login };
