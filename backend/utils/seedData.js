
const mongoose = require('mongoose');
const Question = require('../models/Question');

const sampleQuestions = [
  {
    question: "What is the capital of France?",
    options: ["London", "Berlin", "Paris", "Madrid"],
    correctAnswer: 2,
    subject: "Geography",
    difficulty: "easy",
    points: 1,
    explanation: "Paris is the capital and largest city of France.",
    isActive: true
  },
  {
    question: "What is 2 + 2?",
    options: ["3", "4", "5", "6"],
    correctAnswer: 1,
    subject: "Mathematics",
    difficulty: "easy",
    points: 1,
    explanation: "2 + 2 equals 4.",
    isActive: true
  },
  {
    question: "Which planet is closest to the Sun?",
    options: ["Venus", "Mercury", "Earth", "Mars"],
    correctAnswer: 1,
    subject: "Science",
    difficulty: "easy",
    points: 1,
    explanation: "Mercury is the smallest planet and the one closest to the Sun.",
    isActive: true
  },
  {
    question: "Who wrote 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
    correctAnswer: 1,
    subject: "Literature",
    difficulty: "medium",
    points: 2,
    explanation: "Romeo and Juliet was written by William Shakespeare.",
    isActive: true
  },
  {
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correctAnswer: 3,
    subject: "Geography",
    difficulty: "easy",
    points: 1,
    explanation: "The Pacific Ocean is the largest and deepest ocean on Earth.",
    isActive: true
  },
  {
    question: "In which year did World War II end?",
    options: ["1944", "1945", "1946", "1947"],
    correctAnswer: 1,
    subject: "History",
    difficulty: "medium",
    points: 2,
    explanation: "World War II ended in 1945.",
    isActive: true
  },
  {
    question: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    correctAnswer: 2,
    subject: "Chemistry",
    difficulty: "medium",
    points: 2,
    explanation: "Au is the chemical symbol for gold, from the Latin 'aurum'.",
    isActive: true
  },
  {
    question: "Which programming language is known as the 'language of the web'?",
    options: ["Python", "Java", "JavaScript", "C++"],
    correctAnswer: 2,
    subject: "Computer Science",
    difficulty: "easy",
    points: 1,
    explanation: "JavaScript is widely known as the language of the web.",
    isActive: true
  },
  {
    question: "What is the square root of 144?",
    options: ["10", "11", "12", "13"],
    correctAnswer: 2,
    subject: "Mathematics",
    difficulty: "easy",
    points: 1,
    explanation: "The square root of 144 is 12 (12 × 12 = 144).",
    isActive: true
  },
  {
    question: "Which gas makes up approximately 78% of Earth's atmosphere?",
    options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
    correctAnswer: 2,
    subject: "Science",
    difficulty: "medium",
    points: 2,
    explanation: "Nitrogen makes up about 78% of Earth's atmosphere.",
    isActive: true
  }
];

const seedDatabase = async () => {
  try {
   
    const existingQuestions = await Question.countDocuments();
    
    if (existingQuestions > 0) {
      console.log(`Database already has ${existingQuestions} questions. Skipping seed.`);
      return;
    }

    console.log('Seeding database with sample questions...');
    await Question.insertMany(sampleQuestions);
    console.log(`Successfully seeded ${sampleQuestions.length} questions`);
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const examRoutes = require('./routes/exam');
const questionRoutes = require('./routes/questions');

const app = express();

const checkEnvironmentVariables = () => {
  const required = ['MONGODB_URI', 'JWT_SECRET'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing);
    console.error('Please check your .env file');
    process.exit(1);
  }
  
  console.log('All required environment variables are present');
};

checkEnvironmentVariables();

app.use(helmet());

app.use(cors({
  origin: '*',  
  credentials: true
}));


app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('MongoDB connected successfully');
  

  try {
    await seedDatabase();
  } catch (error) {
    console.error('Seeding failed:', error);
  }
})
.catch(err => console.error('MongoDB connection error:', err));


app.use('/api/auth', authRoutes);
app.use('/api/exam', examRoutes);
app.use('/api/questions', questionRoutes);


app.get('/api/health', (req, res) => {
  res.status(200).json({
    message: 'Server is running successfully',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});


app.use('*', (req, res) => {
  console.log('404 - Route not found:', req.originalUrl);
  res.status(404).json({ message: 'API endpoint not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;