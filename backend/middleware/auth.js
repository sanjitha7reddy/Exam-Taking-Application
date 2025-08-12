
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    console.log('Auth middleware called');
    console.log('Headers:', req.headers);
   
    const authHeader = req.header('Authorization');
    console.log('Authorization header:', authHeader);
   
    const token = authHeader?.replace('Bearer ', '');
    console.log('Extracted token:', token ? 'Token present' : 'No token');
   
    if (!token) {
      console.log('No token provided');
      return res.status(401).json({
        message: 'Access denied. No token provided.'
      });
    }

    
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET not found in environment variables');
      return res.status(500).json({
        message: 'Server configuration error.'
      });
    }

    console.log('Attempting to verify token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Token decoded successfully:', decoded);

    console.log('Looking up user with ID:', decoded.id);
    const user = await User.findById(decoded.id);
   
    if (!user) {
      console.log('User not found for ID:', decoded.id);
      return res.status(401).json({
        message: 'Token is not valid. User not found.'
      });
    }

    console.log('User found:', user.email);
    
    if (!user.isActive) {
      console.log('User account is deactivated:', user.email);
      return res.status(401).json({
        message: 'Account is deactivated.'
      });
    }

    req.user = user;
    console.log('Auth middleware completed successfully');
    next();

  } catch (error) {
    console.error('Auth middleware error details:', error);
   
    if (error.name === 'JsonWebTokenError') {
      console.log('JWT Error:', error.message);
      return res.status(401).json({
        message: 'Invalid token.'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      console.log('Token expired:', error.message);
      return res.status(401).json({
        message: 'Token expired.'
      });
    }
   
    console.error('Unexpected auth error:', error);
    res.status(500).json({
      message: 'Server error during authentication.',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = auth;