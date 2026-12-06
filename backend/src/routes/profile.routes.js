
const express = require("express");
const router = express.Router();

const {
    getProfile,
    saveProfile
} = require("../controllers/profile.controller");

const {
    verifyToken,
    authorizeRoles
} = require("../middlewares/auth.middleware");

router.get(
    "/",
    verifyToken,
    authorizeRoles("student"),
    getProfile
);

router.post(
    "/",
    verifyToken,
    authorizeRoles("student"),
    saveProfile
);

module.exports = router;
