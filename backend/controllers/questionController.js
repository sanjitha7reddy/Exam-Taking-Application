
const Question = require('../models/Question');


const getRandomQuestions = async (req, res) => {
  try {
    console.log('=== getRandomQuestions START ===');
    console.log('User:', req.user?.email);
    console.log('User ID:', req.user?.id);
    console.log('Query params:', req.query);
   
    const { count = 10 } = req.query;
    const questionCount = Math.min(parseInt(count), 50); 
   
    console.log('Question count requested:', questionCount);
   
  
    const mongoose = require('mongoose');
    console.log('Database connection state:', mongoose.connection.readyState);
    
    if (mongoose.connection.readyState !== 1) {
      console.error('Database not connected');
      return res.status(500).json({
        message: 'Database connection error'
      });
    }
   //console logging foe better debugging
    console.log('Checking total questions...');
    const totalQuestions = await Question.countDocuments({ isActive: true });
    console.log('Total active questions in database:', totalQuestions);
   
    if (totalQuestions === 0) {
      console.log('No questions found in database');
      return res.status(404).json({
        message: 'No questions found in database. Please seed the database first.'
      });
    }

    console.log('Attempting to get random questions using aggregation...');
    
    const questions = await Question.find({ isActive: true })
      .select('question options subject difficulty points')
      .limit(Math.min(questionCount, totalQuestions))
      .lean(); 
    
    console.log('Questions retrieved using find():', questions.length);
    
    if (questions.length === 0) {
      console.log('No questions returned from query');
      return res.status(404).json({
        message: 'No questions found'
      });
    }

    // If we need random selection and have more questions than requested
    let selectedQuestions = questions;
    if (questions.length > questionCount) {
      console.log('Shuffling questions for random selection...');
      // shuffle algo
      for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
      }
      selectedQuestions = questions.slice(0, questionCount);
    }

    console.log('Final questions to send:', selectedQuestions.length);
    console.log('Sample question structure:', selectedQuestions[0]);
    console.log('=== getRandomQuestions END ===');

    res.json({
      message: 'Questions retrieved successfully',
      count: selectedQuestions.length,
      questions: selectedQuestions
    });

  } catch (error) {
    console.error('=== ERROR in getRandomQuestions ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Error name:', error.name);
    console.error('Full error object:', error);
    
    res.status(500).json({
      message: 'Server error retrieving questions',
      error: process.env.NODE_ENV === 'development' ? {
        message: error.message,
        stack: error.stack,
        name: error.name
      } : {}
    });
  }
};


const getQuestionById = async (req, res) => {
  try {
    console.log('getQuestionById called for ID:', req.params.id);
   
    const question = await Question.findById(req.params.id);
   
    if (!question || !question.isActive) {
      console.log('Question not found or inactive');
      return res.status(404).json({
        message: 'Question not found'
      });
    }

    console.log('Question found, sending response');
    
    res.json({
      message: 'Question retrieved successfully',
      question
    });
  } catch (error) {
    console.error('Get question by ID error:', error);
    res.status(500).json({
      message: 'Server error retrieving question',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
  getRandomQuestions,
  getQuestionById
};