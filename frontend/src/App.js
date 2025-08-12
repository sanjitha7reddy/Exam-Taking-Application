import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import NavigationBar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Exam/Dashboard';
import StartExam from './components/Exam/StartExam';
import ExamInterface from './components/Exam/ExamInterface';
import Results from './components/Exam/Results';
import ExamHistory from './components/Exam/ExamHistory';
import Profile from './components/Auth/Profile';
import ProtectedRoute from './components/Common/ProtectedRoute';
import Loading from './components/Common/Loading';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const { loading } = useAuth();

  if (loading) {
    return <Loading message="Loading application..." />;
  }

  return (
    <div className="App d-flex flex-column min-vh-100">
      <NavigationBar />
      
      <main className="flex-grow-1">
<Routes>
    
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    
    <Route path="/dashboard" element={
    <ProtectedRoute>
        <Dashboard />
    </ProtectedRoute>
    } />
    
    <Route path="/exam" element={
    <ProtectedRoute>
        <StartExam />
    </ProtectedRoute>
    } />
    
    <Route path="/exam/interface" element={
    <ProtectedRoute>
        <ExamInterface />
    </ProtectedRoute>
    } />
    
    <Route path="/exam/result/:resultId" element={
    <ProtectedRoute>
        <Results />
    </ProtectedRoute>
    } />
    
    <Route path="/history" element={
    <ProtectedRoute>
        <ExamHistory />
    </ProtectedRoute>
    } />
    
    <Route path="/profile" element={
    <ProtectedRoute>
        <Profile />
    </ProtectedRoute>
    } />
          
          
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
         
          <Route path="*" element={
            <div className="container mt-5 text-center">
              <h2>404 - Page Not Found</h2>
              <p>The page you're looking for doesn't exist.</p>
            </div>
          } />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;