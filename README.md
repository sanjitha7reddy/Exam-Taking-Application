# Exam Taking Application

A comprehensive full-stack web application for conducting online examinations with features like user authentication, timed exams, automatic submission, and detailed result analysis.

## Features

### Student Features
- **User Authentication**: Secure registration and login with JWT tokens
- **Exam Interface**: Clean, intuitive exam-taking interface
- **Timer Management**: 30-minute countdown timer with auto-submit
- **Question Navigation**: Easy navigation between questions with status indicators
- **Answer Management**: Select and modify answers before submission
- **Results Analysis**: Detailed performance analysis with explanations
- **Exam History**: Track previous exam attempts and scores
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Technical Features
- **Real-time Timer**: Visual warnings at 5 minutes and 1 minute remaining
- **Secure API**: Rate-limited endpoints with proper authentication
- **Data Validation**: Comprehensive input validation on both frontend and backend
- **Error Handling**: Graceful error handling with user-friendly messages
- **Auto-Submit**: Automatic submission when time runs out
- **Progress Tracking**: Visual progress indicators and question status

##  Technology Stack

### Frontend
- **React.js 18** - Modern UI library
- **React Router DOM** - Client-side routing
- **React Bootstrap** - UI components and styling
- **Bootstrap 5** - CSS framework
- **Axios** - HTTP client for API calls
- **Context API** - State management

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **express-rate-limit** - Rate limiting
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
exam-app/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── examController.js
│   │   └── questionController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── rateLimiter.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Question.js
│   │   └── ExamResult.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── exam.js
│   │   └── questions.js
│   ├── config/
│   │   └── database.js
│   ├── utils/
│   │   └── seedData.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.js
│   │   │   │   ├── Register.js
│   │   │   │   └── Profile.js
│   │   │   ├── Exam/
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── StartExam.js
│   │   │   │   ├── ExamInterface.js
│   │   │   │   ├── Results.js
│   │   │   │   └── ExamHistory.js
│   │   │   ├── Layout/
│   │   │   │   ├── Navbar.js
│   │   │   │   └── Footer.js
│   │   │   └── Common/
│   │   │       ├── Timer.js
│   │   │       ├── Loading.js
│   │   │       └── ProtectedRoute.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── hooks/
│   │   │   └── useTimer.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .env
├── postman/
│   └── exam-app-collection.json
└── README.md


## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/exam-app.git
   cd exam-app
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

   Create a `.env` file in the backend directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/examapp
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production_2024
   JWT_EXPIRE=7d
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

   Create a `.env` file in the frontend directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_EXAM_DURATION=1800
   ```

### Database Setup

1. **Start MongoDB**
   ```bash
   mongod
   ```

2. **Seed the database with sample questions**
   ```bash
   cd backend
   npm run seed
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   Server will run on http://localhost:5000

2. **Start the frontend application**
   ```bash
   cd frontend
   npm start
   ```
   Application will run on http://localhost:3000


## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/examapp
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
```

**Frontend (.env)**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_EXAM_DURATION=1800
```

For more information or support, please open an issue on GitHub or contact the development team.