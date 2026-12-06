
const express = require("express");
const router = express.Router();

const {
    getScores,
    saveScores
} = require("../controllers/score.controller");

const {
    verifyToken,
    authorizeRoles
} = require("../middlewares/auth.middleware");

router.get(
    "/",
    verifyToken,
    authorizeRoles("student"),
    getScores
);

router.post(
    "/",
    verifyToken,
    authorizeRoles("student"),
    saveScores
);

module.exports = router;
