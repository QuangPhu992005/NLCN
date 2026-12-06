const express = require('express');
const { getMajors, getMajor } = require('../controllers/major.controller');
const router = express.Router();
router.get('/', getMajors);
router.get('/:id', getMajor);
module.exports = router;
