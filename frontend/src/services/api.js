import axios from 'axios';
import { LOCAL_STORAGE_KEYS, MESSAGES } from '../utils/constants';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});


api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
     
      const { status, data } = error.response;
      
      if (status === 401) {
        
        localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
        localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_DATA);
        window.location.href = '/login';
        return Promise.reject(new Error(MESSAGES.ERROR.UNAUTHORIZED));
      }
      
      if (status === 429) {
        return Promise.reject(new Error('Too many requests. Please try again later.'));
      }
      
      return Promise.reject(new Error(data.message || MESSAGES.ERROR.GENERIC));
    } else if (error.request) {
      
      return Promise.reject(new Error(MESSAGES.ERROR.NETWORK));
    } else {
      
      return Promise.reject(new Error(MESSAGES.ERROR.GENERIC));
    }
  }
);


export const authAPI = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  }
};


export const questionsAPI = {
  getRandomQuestions: async (count = 10) => {
    const response = await api.get(`/questions/random?count=${count}`);
    return response.data;
  },
  
  getQuestionById: async (id) => {
    const response = await api.get(`/questions/${id}`);
    return response.data;
  }
};


export const examAPI = {
  submitExam: async (examData) => {
    const response = await api.post('/exam/submit', examData);
    return response.data;
  },
  
  getResult: async (resultId) => {
    const response = await api.get(`/exam/result/${resultId}`);
    return response.data;
  },
  
  getHistory: async () => {
    const response = await api.get('/exam/history');
    return response.data;
  }
};

export default api;