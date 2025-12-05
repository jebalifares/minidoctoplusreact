import axios from 'axios';
import { API_BASE } from './apiconfig';

const axiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      const errorCode = error.response.data?.code;
      const errorMessage = error.response.data?.error;
      const responseData = error.response.data;
      
      console.log('Erreur 401 détectée:', { 
        errorCode, 
        errorMessage, 
        responseData,
        url: error.config?.url,
        method: error.config?.method
      });
      
      if (errorCode === 'TOKEN_EXPIRED' || 
          errorCode === 'TOKEN_INVALID' || 
          errorMessage?.includes('expired') ||
          errorMessage?.includes('invalid') ||
          errorMessage?.includes('JWT') ||
          errorMessage?.includes('token')) {
        
        console.log('Token expiré ou invalide détecté, déconnexion automatique...');
        
        clearSession();
        window.dispatchEvent(new CustomEvent('tokenExpired', { 
          detail: { 
            message: 'Votre session a expiré. Veuillez vous reconnecter.',
            reason: 'TOKEN_EXPIRED'
          } 
        }));
        
      } else if (errorMessage === 'Invalid credentials.' || 
                 responseData === 'Invalid credentials.' ||
                 errorMessage === 'Bad credentials') {
        
        console.log('Problème d\'authentification détecté (Invalid credentials)');
        
       
      } else if (errorCode === 'ACCESS_DENIED' || 
                 errorMessage?.includes('access') ||
                 errorMessage?.includes('forbidden')) {
        
        console.log('Accès refusé détecté, déconnexion automatique...');
        
        clearSession();
        window.dispatchEvent(new CustomEvent('tokenExpired', { 
          detail: { 
            message: 'Accès refusé. Veuillez vous reconnecter.',
            reason: 'ACCESS_DENIED'
          } 
        }));
        
      } else {
        console.log('Autre erreur 401 détectée, déconnexion préventive...');
        clearSession();
        window.dispatchEvent(new CustomEvent('tokenExpired', { 
          detail: { 
            message: 'Erreur d\'authentification, déconnexion préventive',
            reason: 'UNKNOWN_401'
          } 
        }));
      }
    }
    
    if (error.response?.status === 403) {
      console.log('Erreur 403 (Forbidden) détectée, vérification des droits...');
      console.log('URL de la requête:', error.config?.url);
      console.log('Méthode de la requête:', error.config?.method);
      console.log('Headers de la requête:', error.config?.headers);
      console.log('Token présent:', !!localStorage.getItem('token'));
      
      const errorMessage = error.response.data?.error;
      const errorData = error.response.data;
      
      console.log('Détails de l\'erreur 403:', { errorMessage, errorData });
      
      if (errorMessage?.includes('insufficient') || 
          errorMessage?.includes('permission') ||
          errorMessage?.includes('role')) {
        
        console.log('Droits insuffisants détectés, déconnexion...');
        clearSession();
        window.dispatchEvent(new CustomEvent('tokenExpired', { 
          detail: { 
            message: 'Droits insuffisants. Veuillez vous reconnecter.',
            reason: 'INSUFFICIENT_PERMISSIONS'
          } 
        }));
      } else {
        console.log('Erreur 403 non critique, continuation...');
      }
    }
    return Promise.reject(error);
  }
);

export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  return !!token;
};

export const getToken = () => {
  return localStorage.getItem('token');
};

export const getUserInfo = () => {
  const userInfo = {
    id: localStorage.getItem('id'),
    username: localStorage.getItem('username'),
    photoUrl: localStorage.getItem('photoUrl'),
    role: localStorage.getItem('user')
  };
  
  return Object.values(userInfo).every(value => value !== null) ? userInfo : null;
};

export default axiosInstance; 
