const ExamResult = require('../models/ExamResult');
const Question = require('../models/Question');
const User = require('../models/User');

const submitExam = async (req, res) => {
  try {
    const {
      questions,
      answers,
      startTime,
      endTime,
      duration
    } = req.body;

   
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        message: 'Questions array is required'
      });
    }

    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({
        message: 'Answers object is required'
      });
    }

    if (!startTime || !endTime) {
      return res.status(400).json({
        message: 'Start time and end time are required'
      });
    }

    
    const questionIds = questions.map(q => q._id || q.id);
    const correctQuestions = await Question.find({
      _id: { $in: questionIds }
    }).select('_id correctAnswer points');

    if (correctQuestions.length !== questions.length) {
      return res.status(400).json({
        message: 'Some questions not found in database'
      });
    }

    
    let correctAnswers = 0;
    let totalScore = 0;
    let maxScore = 0;
    const detailedResults = [];

    for (let i = 0; i < questions.length; i++) {
      const questionId = questions[i]._id || questions[i].id;
      const dbQuestion = correctQuestions.find(q => q._id.toString() === questionId);
      
      if (!dbQuestion) continue;

      const selectedAnswer = answers[questionId];
      const isCorrect = selectedAnswer !== undefined && 
                       selectedAnswer !== null && 
                       parseInt(selectedAnswer) === dbQuestion.correctAnswer;
      
      const points = dbQuestion.points || 1;
      maxScore += points;

      if (isCorrect) {
        correctAnswers++;
        totalScore += points;
      }

      detailedResults.push({
        questionId: dbQuestion._id,
        selectedAnswer: selectedAnswer !== undefined ? parseInt(selectedAnswer) : null,
        isCorrect,
        timeSpent: 0 
      });
    }

    const incorrectAnswers = questions.length - correctAnswers;
    const unansweredQuestions = Object.keys(answers).length < questions.length ? 
                               questions.length - Object.keys(answers).length : 0;
    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

   
    const examResult = new ExamResult({
      userId: req.user.id,
      questions: detailedResults,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      duration: duration || Math.floor((new Date(endTime) - new Date(startTime)) / 1000),
      totalQuestions: questions.length,
      correctAnswers,
      incorrectAnswers,
      unansweredQuestions,
      score: totalScore,
      percentage,
      status: 'completed'
    });

    await examResult.save();

    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        examAttempts: {
          examId: examResult._id,
          attemptDate: new Date()
        }
      }
    });

    res.json({
      message: 'Exam submitted successfully',
      result: {
        id: examResult._id,
        totalQuestions: examResult.totalQuestions,
        correctAnswers: examResult.correctAnswers,
        incorrectAnswers: examResult.incorrectAnswers,
        unansweredQuestions: examResult.unansweredQuestions,
        score: examResult.score,
        percentage: examResult.percentage,
        duration: examResult.duration,
        status: examResult.status
      }
    });

  } catch (error) {
    console.error('Submit exam error:', error);
    res.status(500).json({
      message: 'Server error submitting exam'
    });
  }
};


const getExamResult = async (req, res) => {
  try {
    const result = await ExamResult.findOne({
      _id: req.params.id,
      userId: req.user.id
    }).populate('questions.questionId', 'question options correctAnswer explanation');

    if (!result) {
      return res.status(404).json({
        message: 'Exam result not found'
      });
    }

    res.json({
      message: 'Exam result retrieved successfully',
      result
    });

  } catch (error) {
    console.error('Get exam result error:', error);
    res.status(500).json({
      message: 'Server error retrieving exam result'
    });
  }
};


const getExamHistory = async (req, res) => {
  try {
    const results = await ExamResult.find({ userId: req.user.id })
      .select('-questions')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      message: 'Exam history retrieved successfully',
      results
    });

  } catch (error) {
    console.error('Get exam history error:', error);
    res.status(500).json({
      message: 'Server error retrieving exam history'
    });
  }
};

module.exports = {
  submitExam,
  getExamResult,
  getExamHistory
};