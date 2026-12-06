const express = require("express");
const router = express.Router();

const {
    getPreferences,
    savePreferences
} = require("../controllers/preference.controller");

const {
    verifyToken,
    authorizeRoles
} = require("../middlewares/auth.middleware");

router.get(
    "/",
    verifyToken,
    authorizeRoles("student"),
    getPreferences
);

router.post(
    "/",
    verifyToken,
    authorizeRoles("student"),
    savePreferences
);

module.exports = router;
