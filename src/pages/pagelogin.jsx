import '../styles/pagelogin.css'
import '../styles/buttons.css'
import { useState, useEffect } from 'react';
import axiosInstance from '../composants/config/axiosConfig'
import { useNavigate } from 'react-router-dom';
import imageclinique from '../assets/img_clinique.jpg'
import icon from '../assets/Icon.png'

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  let navigate = useNavigate()
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false); 
  const [emailValid, setEmailValid] = useState(true);
  const [passwordValid, setPasswordValid] = useState(true);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [success, setSuccess] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('PATIENT'); 
  const [specialty, setSpecialty] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [bio, setBio] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMatch, setPasswordMatch] = useState(true);
  
  useEffect(() => {
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailValid(false);
    } else {
      setEmailValid(true);
    }
  }, [email]);

  useEffect(() => {
    if (password && password.length < 6) {
      setPasswordValid(false);
    } else {
      setPasswordValid(true);
    }
  }, [password]);

  useEffect(() => {
    if (confirmPassword && password !== confirmPassword) {
      setPasswordMatch(false);
    } else {
      setPasswordMatch(true);
    }
  }, [password, confirmPassword]);

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (loginAttempts >= 5) {
      setPopupMessage('Trop de tentatives de connexion échouées. Veuillez contacter l\'administrateur.');
      setShowPopup(true);
    }
  }, [loginAttempts]);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!emailValid || !passwordValid) {
      setError('Veuillez corriger les erreurs avant de continuer');
      return;
    }

    if (loginAttempts >= 5) {
      setError('Trop de tentatives échouées. Contactez l\'administrateur.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.post(`/api/auth/signin`, {
        email,
        password,
      });

	  const { accessToken, id, username, email: userEmail, roles, tokenType } = response.data;
	   
	   setLoginAttempts(0);
	   
	   localStorage.setItem('token', accessToken);
	   localStorage.setItem('id', id);
	   localStorage.setItem('username', username);
	   localStorage.setItem('email', userEmail);
	   localStorage.setItem('tokenType', tokenType);
	   const userRole = Array.isArray(roles) ? roles[0] : roles;
	   localStorage.setItem('userRole', userRole);

      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      if (window.showNotification) {
        window.showNotification('Connexion réussie !', 'success', 3000);
      }

      setSuccess(true);

      setTimeout(() => {
        if (userRole === 'PROFESSIONAL') {
          navigate('/pagemedecin');
        } else {
          navigate('/');
        }
      }, 1000);

    } catch (error) {
      console.error('Erreur de connexion :', error);
      
      setLoginAttempts(prev => prev + 1);
      
      if (error.response?.status === 401) {
        setError('Email ou mot de passe incorrect');
      } else if (error.response?.status === 404) {
        setError('Utilisateur non trouvé');
      } else if (error.response?.status === 403) {
        setError('Compte désactivé. Contactez l\'administrateur.');
      } else if (error.code === 'NETWORK_ERROR') {
        setError('Erreur de connexion réseau. Vérifiez votre connexion internet.');
      } else {
        setError('Erreur de connexion. Veuillez réessayer.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    
    if (!emailValid || !passwordValid || !passwordMatch) {
      setError('Veuillez corriger les erreurs avant de continuer');
      return;
    }
    
    if (!fullName || !phone) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const signupData = {
        email,
        password,
        fullName,
        phone,
        role
      };

      if (role === 'PROFESSIONAL') {
        signupData.specialty = specialty;
        signupData.experienceYears = parseInt(experienceYears);
        signupData.bio = bio;
      }

      const response = await axiosInstance.post(`/api/auth/signup`, signupData);

      // Notification de succès
      if (window.showNotification) {
        window.showNotification('Inscription réussie ! Vous pouvez maintenant vous connecter.', 'success', 3000);
      }

      // Switch to login form
      setIsLogin(true);
      setSuccess(true);
      
      // Clear password fields
      setPassword('');
      setConfirmPassword('');

    } catch (error) {
      console.error('Erreur d\'inscription :', error);
      
      if (error.response?.status === 400) {
        const errorMessage = error.response.data.message || 'Erreur lors de l\'inscription';
        setError(errorMessage.includes('Email') ? 'Cet email est déjà utilisé' : errorMessage);
      } else if (error.code === 'NETWORK_ERROR') {
        setError('Erreur de connexion réseau. Vérifiez votre connexion internet.');
      } else {
        setError('Erreur lors de l\'inscription. Veuillez réessayer.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    if (isLogin) {
      handleLogin(e);
    } else {
      handleSignup(e);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSubmit(e);
    }
  };

  const handleForgotPassword = () => {
    setPopupMessage('Pour réinitialiser votre mot de passe, contactez l\'administrateur.');
    setShowPopup(true);
  };

  const handleContactAdmin = () => {
    setPopupMessage('Pour toute assistance, contactez l\'administrateur.');
    setShowPopup(true);
  };

  const closePopup = () => {
    setShowPopup(false);
    setPopupMessage('');
  };

  const switchToSignup = () => {
    setIsLogin(false);
    setError('');
    setSuccess(false);
  };

  const switchToLogin = () => {
    setIsLogin(true);
    setError('');
    setSuccess(false);
  };

  return (
    <>
      <div className='accueil'>
        <div className='image-container'>
          <img src={imageclinique} className='img_cli_acc' alt="Clinique" />
        </div>

        <form className='formulaire' onSubmit={handleSubmit}>
          
          <div className='auth-switch'>
            <button 
              type="button"
              className={`auth-switch-btn ${isLogin ? 'active' : ''}`}
              onClick={switchToLogin}
            >
              Connexion
            </button>
            <button 
              type="button"
              className={`auth-switch-btn ${!isLogin ? 'active' : ''}`}
              onClick={switchToSignup}
            >
              Inscription
            </button>
          </div>
          
          <div className='formulaire_1'>
            <p className='text'>
              <span>DoctoMini++ Gestion médicale </span><br />
              {isLogin ? 'Connectez-vous à votre compte' : 'Créez votre compte'}
            </p>
            
            {error && (
              <div className="error-message">
                <span className="error-icon">⚠️</span>
                {error}
              </div>
            )}
            
            {/* Signup specific fields */}
            {!isLogin && (
              <>
                <div className="form-group">
                  <label htmlFor="fullName" className='login-label'>
                    Nom complet *
                  </label>
                  <input 
                    type="text" 
                    id="fullName" 
                    name="fullName" 
                    value={fullName} 
                    onChange={(e) => setFullName(e.target.value)} 
                    placeholder='Entrez votre nom complet' 
                    required 
                    className="login-input"
                    disabled={isLoading}
                    onKeyPress={handleKeyPress}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className='login-label'>
                    Téléphone *
                  </label>
                  <input 
                    type="tel" 
                    id="phone" 
                    name="phone" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)} 
                    placeholder='Entrez votre numéro de téléphone' 
                    required 
                    className="login-input"
                    disabled={isLoading}
                    onKeyPress={handleKeyPress}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="role" className='login-label'>
                    Rôle *
                  </label>
                  <select 
                    id="role" 
                    name="role" 
                    value={role} 
                    onChange={(e) => setRole(e.target.value)} 
                    className="login-input"
                    disabled={isLoading}
                  >
                    <option value="PATIENT">Patient</option>
                    <option value="PROFESSIONAL">Professionnel de santé</option>
                  </select>
                </div>

                {role === 'PROFESSIONAL' && (
                  <>
                    <div className="form-group">
                      <label htmlFor="specialty" className='login-label'>
                        Spécialité
                      </label>
                      <input 
                        type="text" 
                        id="specialty" 
                        name="specialty" 
                        value={specialty} 
                        onChange={(e) => setSpecialty(e.target.value)} 
                        placeholder='Votre spécialité médicale' 
                        className="login-input"
                        disabled={isLoading}
                        onKeyPress={handleKeyPress}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="experienceYears" className='login-label'>
                        Années d'expérience
                      </label>
                      <input 
                        type="number" 
                        id="experienceYears" 
                        name="experienceYears" 
                        value={experienceYears} 
                        onChange={(e) => setExperienceYears(e.target.value)} 
                        placeholder="Nombre d\'années expérience' "
                        min="0"
                        className="login-input"
                        disabled={isLoading}
                        onKeyPress={handleKeyPress}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="bio" className='login-label'>
                        Bio / Description
                      </label>
                      <textarea 
                        id="bio" 
                        name="bio" 
                        value={bio} 
                        onChange={(e) => setBio(e.target.value)} 
                        placeholder='Une brève description de vous-même' 
                        rows="3"
                        className="login-input"
                        disabled={isLoading}
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {/* Common fields */}
            <div className="form-group">
              <label htmlFor="email" className='login-label'>
                Email *
                {!emailValid && email && (
                  <span className="validation-error"> *</span>
                )}
              </label>
              <input 
                type="email" 
                id="email" 
                name="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder='Entrez votre email' 
                required 
                className={`login-input ${!emailValid && email ? 'error' : ''}`}
                disabled={isLoading}
                onKeyPress={handleKeyPress}
              />
              {!emailValid && email && (
                <span className="validation-message">Format d'email invalide</span>
              )}
            </div>
    
            <div className="form-group">
              <label htmlFor="password" className='login-label'>
                Mot de passe *
                {!passwordValid && password && (
                  <span className="validation-error"> *</span>
                )}
              </label>
              <div className="password-input-container">
                <input 
                  type={showPassword ? "text" : "password"} 
                  id="password" 
                  name="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder={isLogin ? 'Entrez votre mot de passe' : 'Créez un mot de passe (min. 6 caractères)'} 
                  required 
                  className={`login-input password-input ${!passwordValid && password ? 'error' : ''}`}
                  disabled={isLoading}
                  onKeyPress={handleKeyPress}
                />
                <button 
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {!passwordValid && password && (
                <span className="validation-message">Le mot de passe doit contenir au moins 6 caractères</span>
              )}
            </div>

            {/* Confirm password for signup */}
            {!isLogin && (
              <div className="form-group">
                <label htmlFor="confirmPassword" className='login-label'>
                  Confirmer le mot de passe *
                  {!passwordMatch && confirmPassword && (
                    <span className="validation-error"> *</span>
                  )}
                </label>
                <div className="password-input-container">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    id="confirmPassword" 
                    name="confirmPassword" 
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    placeholder='Confirmez votre mot de passe' 
                    required 
                    className={`login-input password-input ${!passwordMatch && confirmPassword ? 'error' : ''}`}
                    disabled={isLoading}
                    onKeyPress={handleKeyPress}
                  />
                </div>
                {!passwordMatch && confirmPassword && (
                  <span className="validation-message">Les mots de passe ne correspondent pas</span>
                )}
              </div>
            )}

            {/* Login specific fields */}
            {isLogin && (
              <>
                {loginAttempts > 0 && (
                  <div className="attempt-counter">
                    Tentatives de connexion : {loginAttempts}/5
                    {loginAttempts >= 3 && (
                      <div className="warning-text">
                        ⚠️ Trop de tentatives échouées
                      </div>
                    )}
                  </div>
                )}

                <div className="form-options">
                  <label className="remember-me">
                    <input 
                      type="checkbox" 
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      disabled={isLoading}
                    />
                    <span>Se souvenir de moi</span>
                  </label>
                  <button 
                    type="button" 
                    className="forgot-password"
                    onClick={handleForgotPassword}
                    disabled={isLoading}
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
              </>
            )}
            
            <button 
              type="submit" 
              className={`modern-login-button ${isLoading ? 'loading' : ''} ${success ? 'success' : ''}`} 
              disabled={
                isLoading || 
                !emailValid || 
                !passwordValid || 
                (isLogin && loginAttempts >= 5) ||
                (!isLogin && (!passwordMatch || !fullName || !phone))
              }
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  {isLogin ? 'Connexion...' : 'Inscription...'}
                </>
              ) : success ? (
                <>
                  ✅ {isLogin ? 'Connexion réussie' : 'Inscription réussie'}
                  <img src={icon} className='icon' alt="Connexion" />
                </>
              ) : (
                <>
                  {isLogin ? 'Se connecter' : 'S\'inscrire'} 
                  <img src={icon} className='icon' alt="Connexion" />
                </>
              )}
            </button>

            <div className="auth-switch-link">
              {isLogin ? (
                <p>
                  Pas encore de compte ?{' '}
                  <button type="button" className="switch-link" onClick={switchToSignup}>
                    Créer un compte
                  </button>
                </p>
              ) : (
                <p>
                  Déjà un compte ?{' '}
                  <button type="button" className="switch-link" onClick={switchToLogin}>
                    Se connecter
                  </button>
                </p>
              )}
            </div>

            <div className="login-footer">
              <p>DoctoMini++ - Gestion médicale</p>
              <button 
                type="button" 
                className="contact-admin"
                onClick={handleContactAdmin}
              >
                Besoin d'aide ? Contactez Fares
              </button>
            </div>
          </div>
        </form>
      </div>

      {showPopup && (
        <div className="popup-overlay" onClick={closePopup}>
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <h3>📞 Contact Fares</h3>
              <button className="popup-close" onClick={closePopup}>×</button>
            </div>
            <div className="popup-body">
              <p>{popupMessage}</p>
              <div className="admin-contact">
                <p><strong>Téléphone :</strong> +216 27 671 952</p>
                <p><strong>Email :</strong> jbeli.feres.dev@gmail.com</p>
              </div>
            </div>
            <div className="popup-footer">
              <button className="popup-btn" onClick={closePopup}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default AuthPage;