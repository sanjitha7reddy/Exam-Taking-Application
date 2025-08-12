import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import { LOCAL_STORAGE_KEYS } from '../utils/constants';



const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  error: null
};


const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  UPDATE_USER: 'UPDATE_USER'
};


const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null
      };
case AUTH_ACTIONS.LOGOUT:
    return {
    ...state,
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null
    };
case AUTH_ACTIONS.SET_ERROR:
    return {
    ...state,
    error: action.payload,
    loading: false
    };
case AUTH_ACTIONS.CLEAR_ERROR:
    return {
    ...state,
    error: null
    };
    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: action.payload
      };
    default:
      return state;
  }
};

const AuthContext = createContext();


export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
      const userData = localStorage.getItem(LOCAL_STORAGE_KEYS.USER_DATA);

      if (token && userData) {
        try {
          const user = JSON.parse(userData);
          dispatch({
            type: AUTH_ACTIONS.LOGIN_SUCCESS,
            payload: { user, token }
          });
          
         
          await authAPI.getProfile();
        } catch (error) {
          console.error('Token validation failed:', error);
          logout();
        }
      } else {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      }
    };

    loadUser();
  }, []);

const login = async (credentials) => {
try {
dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

const response = await authAPI.login(credentials);
const { user, token } = response;

localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(user));

dispatch({
type: AUTH_ACTIONS.LOGIN_SUCCESS,
payload: { user, token }
});

return response;
} catch (error) {
dispatch({
type: AUTH_ACTIONS.SET_ERROR,
payload: error.message
});
throw error;
}
};


const register = async (userData) => {
try {
dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

const response = await authAPI.register(userData);
const { user, token } = response;

localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(user));

dispatch({
type: AUTH_ACTIONS.LOGIN_SUCCESS,
payload: { user, token }
});

return response;
} catch (error) {
dispatch({
type: AUTH_ACTIONS.SET_ERROR,
payload: error.message
});
throw error;
}
};

  const logout = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_DATA);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.EXAM_STATE);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.CURRENT_EXAM);
    
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  };


  const clearError =useCallback(() => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  },[]);


  const updateUser = (userData) => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
    dispatch({
      type: AUTH_ACTIONS.UPDATE_USER,
      payload: userData
    });
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    clearError,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};