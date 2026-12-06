const express = require("express");
const router = express.Router();

const {
    recommendMajors
} = require("../controllers/recommendation.controller");

const {
    verifyToken,
    authorizeRoles
} = require("../middlewares/auth.middleware");

router.get(
    "/",
    verifyToken,
    authorizeRoles("student"),
    recommendMajors
);

module.exports = router;
