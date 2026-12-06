
const express = require("express");
const router = express.Router();

const {
    getSubjects
} = require("../controllers/subject.controller");

router.get("/", getSubjects);

module.exports = router;
