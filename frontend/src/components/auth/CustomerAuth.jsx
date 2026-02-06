import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../../config/api';
import CapsuleLogo from '../CapsuleLogo';
import '../../styles/auth.css';

export const CustomerAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isLogin, setIsLogin] = useState(
    location.pathname === '/customer/login' ? true : false
  );
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  const [signupData, setSignupData] = useState({
    email: '',
    username: '',
    first_name: '',
    last_name: '',
    password: '',
    password_confirm: '',
    phone_number: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
  });

  // Handle login form change
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle signup form change
  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    setSignupData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validate login form
  const validateLogin = () => {
    const errors = {};
    if (!loginData.email) errors.email = 'Email is required';
    if (!loginData.password) errors.password = 'Password is required';
    return Object.keys(errors).length === 0 ? null : errors;
  };

  // Validate signup form
  const validateSignup = () => {
    const errors = {};
    if (!signupData.email) errors.email = 'Email is required';
    if (!signupData.username) errors.username = 'Username is required';
    if (!signupData.first_name) errors.first_name = 'First name is required';
    if (!signupData.last_name) errors.last_name = 'Last name is required';
    if (!signupData.password) errors.password = 'Password is required';
    if (signupData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    if (signupData.password !== signupData.password_confirm) {
      errors.password_confirm = 'Passwords do not match';
    }
    // Validate phone number if provided
    if (signupData.phone_number) {
      const phoneDigits = signupData.phone_number.replace(/\D/g, '');
      if (phoneDigits.length !== 11) {
        errors.phone_number = 'Philippines phone number must be exactly 11 digits';
      } else if (!phoneDigits.startsWith('09')) {
        errors.phone_number = 'Philippines phone number must start with 09';
      }
    }
    return Object.keys(errors).length === 0 ? null : errors;
  };

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    
    const errors = validateLogin();
    if (errors) {
      setFormErrors(errors);
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Static login - simulate successful authentication
      setSuccessMessage('Login successful! Redirecting...');
      console.log('Login successful (static mode)');
      
      // Store user info - static data
      const userData = {
        id: 1,
        email: loginData.email,
        username: 'user',
        first_name: 'Customer',
        last_name: 'User',
        user_type: 'customer'
      };
      
      const profileData = {
        id: 1,
        user_id: 1,
        first_name: 'Customer',
        last_name: 'User',
        phone_number: loginData.email,
        address: 'Sample Address',
        city: 'Sample City',
        state: 'Sample State',
        postal_code: '0000',
        user_type: 'customer'
      };
      
      sessionStorage.setItem('user', JSON.stringify(userData));
      sessionStorage.setItem('profile', JSON.stringify(profileData));
      
      setTimeout(() => navigate('/customer/dashboard'), 1500);
    } catch (error) {
      setErrorMessage(error.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle signup
  const handleSignup = async (e) => {
    e.preventDefault();
    
    const errors = validateSignup();
    if (errors) {
      setFormErrors(errors);
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Static signup - simulate successful account creation
      setSuccessMessage('Account created successfully! Logging you in...');
      console.log('Signup successful (static mode)');
      
      // Store user info - static data
      const userData = {
        id: Math.random(),
        email: signupData.email,
        username: signupData.username,
        first_name: signupData.first_name,
        last_name: signupData.last_name,
        user_type: 'customer'
      };
      
      const profileData = {
        id: Math.random(),
        user_id: userData.id,
        first_name: signupData.first_name,
        last_name: signupData.last_name,
        phone_number: signupData.phone_number,
        address: signupData.address,
        city: signupData.city,
        state: signupData.state,
        postal_code: signupData.postal_code,
        user_type: 'customer'
      };
      
      // Auto-login after signup
      setTimeout(() => {
        sessionStorage.setItem('user', JSON.stringify(userData));
        sessionStorage.setItem('profile', JSON.stringify(profileData));
        navigate('/customer/dashboard');
      }, 1500);
    } catch (error) {
      setErrorMessage(error.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Left Section - Branding */}
        <div className="auth-left">
          <CapsuleLogo size={100} />
          <h1>MedFinder</h1>
          <p>Find medicines and medical supplies near you effortlessly</p>
          
          <div className="features">
            <div className="feature-item">
              <div className="feature-icon">🔍</div>
              <div className="feature-text">
                <strong>Easy Search</strong> - Find medicines by name, brand, or category
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📍</div>
              <div className="feature-text">
                <strong>Find Pharmacies</strong> - Locate nearby pharmacies with real-time availability
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">💊</div>
              <div className="feature-text">
                <strong>Best Prices</strong> - Compare prices and get the best deals
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Form */}
        <div className="auth-right">
          <div className="logo-section">
            <div className="logo-text">Customer Portal</div>
            <div className="logo-subtext">Search and find medicines easily</div>
          </div>

          {/* Tabs */}
          <div className="tabs">
            <div
              className={`tab ${isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(true);
                setFormErrors({});
                setErrorMessage('');
                setSuccessMessage('');
              }}
            >
              Login
            </div>
            <div
              className={`tab ${!isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(false);
                setFormErrors({});
                setErrorMessage('');
                setSuccessMessage('');
              }}
            >
              Sign Up
            </div>
          </div>

          {/* Messages */}
          {errorMessage && (
            <div className="message-box message-error">
              <span className="message-icon">⚠️</span>
              <div className="message-content">{errorMessage}</div>
            </div>
          )}
          {successMessage && (
            <div className="message-box message-success">
              <span className="message-icon">✓</span>
              <div className="message-content">{successMessage}</div>
            </div>
          )}

          {/* Login Form */}
          {isLogin ? (
            <form onSubmit={handleLogin}>
              <div className="form-header">
                <h2>Welcome Back</h2>
                <p>
                  Don't have an account?{' '}
                  <a onClick={() => {
                    setIsLogin(false);
                    setFormErrors({});
                  }}>
                    Sign up
                  </a>
                </p>
              </div>

              <div className={`form-group ${formErrors.email ? 'error' : ''}`}>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  disabled={loading}
                />
                {formErrors.email && <div className="form-error">{formErrors.email}</div>}
              </div>

              <div className={`form-group ${formErrors.password ? 'error' : ''}`}>
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  disabled={loading}
                />
                {formErrors.password && <div className="form-error">{formErrors.password}</div>}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="loading"></span> : 'Login'}
                </button>
              </div>
            </form>
          ) : (
            /* Signup Form */
            <form onSubmit={handleSignup}>
              <div className="form-header">
                <h2>Create Account</h2>
                <p>
                  Already have an account?{' '}
                  <a onClick={() => {
                    setIsLogin(true);
                    setFormErrors({});
                  }}>
                    Login
                  </a>
                </p>
              </div>

              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  name="first_name"
                  placeholder="John"
                  value={signupData.first_name}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.first_name ? 'error' : ''}
                />
                {formErrors.first_name && <div className="form-error">{formErrors.first_name}</div>}
              </div>

              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  name="last_name"
                  placeholder="Doe"
                  value={signupData.last_name}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.last_name ? 'error' : ''}
                />
                {formErrors.last_name && <div className="form-error">{formErrors.last_name}</div>}
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.email ? 'error' : ''}
                />
                {formErrors.email && <div className="form-error">{formErrors.email}</div>}
              </div>

              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  name="username"
                  placeholder="johndoe"
                  value={signupData.username}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.username ? 'error' : ''}
                />
                {formErrors.username && <div className="form-error">{formErrors.username}</div>}
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone_number"
                  placeholder="09XXXXXXXXX (11 digits)"
                  value={signupData.phone_number}
                  onChange={handleSignupChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  placeholder="Mumbai"
                  value={signupData.city}
                  onChange={handleSignupChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={signupData.password}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.password ? 'error' : ''}
                />
                {formErrors.password && <div className="form-error">{formErrors.password}</div>}
              </div>

              <div className="form-group">
                <label>Confirm Password *</label>
                <input
                  type="password"
                  name="password_confirm"
                  placeholder="••••••••"
                  value={signupData.password_confirm}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.password_confirm ? 'error' : ''}
                />
                {formErrors.password_confirm && (
                  <div className="form-error">{formErrors.password_confirm}</div>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="loading"></span> : 'Create Account'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerAuth;
