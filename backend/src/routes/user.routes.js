
const express = require("express");
const router = express.Router();

const {
    verifyToken,
    authorizeRoles
} = require("../middlewares/auth.middleware");

router.get("/profile", verifyToken, (req, res) => {
    res.json({
        success: true,
        message: "Xác thực thành công",
        user: req.user
    });
});

router.get(
    "/admin",
    verifyToken,
    authorizeRoles("admin"),
    (req, res) => {
        res.json({
            success: true,
            message: "Chào mừng quản trị viên"
        });
    }
);

module.exports = router;
