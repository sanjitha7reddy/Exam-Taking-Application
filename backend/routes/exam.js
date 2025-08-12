const express = require('express');
const { submitExam, getExamResult, getExamHistory } = require('../controllers/examController');
const auth = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(auth);
router.use(apiLimiter);


router.post('/submit', submitExam);
router.get('/result/:id', getExamResult);
router.get('/history', getExamHistory);

module.exports = router;