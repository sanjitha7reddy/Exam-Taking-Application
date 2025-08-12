const express = require('express');
const { getRandomQuestions, getQuestionById } = require('../controllers/questionController');
const auth = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();


router.use(auth);
router.use(apiLimiter);


router.get('/random', getRandomQuestions);
router.get('/:id', getQuestionById);

module.exports = router;