import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../../config/api';
import CapsuleLogo from '../CapsuleLogo';
import '../../styles/auth.css';

export const PharmacyAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isLogin, setIsLogin] = useState(
    location.pathname === '/pharmacy/login' ? true : false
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
    user_type: 'pharmacy',
    pharmacy_name: '',
    license_number: '',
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
    if (!signupData.first_name) errors.first_name = 'Contact person first name is required';
    if (!signupData.last_name) errors.last_name = 'Contact person last name is required';
    if (!signupData.pharmacy_name) errors.pharmacy_name = 'Pharmacy name is required';
    if (!signupData.license_number) errors.license_number = 'License number is required';
    if (!signupData.phone_number) errors.phone_number = 'Phone number is required';
    if (!signupData.address) errors.address = 'Address is required';
    if (!signupData.city) errors.city = 'City is required';
    if (!signupData.password) errors.password = 'Password is required';
    if (signupData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    if (signupData.password !== signupData.password_confirm) {
      errors.password_confirm = 'Passwords do not match';
    }
    if (signupData.phone_number) {
      const phoneDigits = signupData.phone_number.replace(/\D/g, '');
      if (phoneDigits.length !== 11) {
        errors.phone_number = 'Philippines phone number must be exactly 11 digits (e.g., 09123456789)';
      } else if (!phoneDigits.startsWith('09')) {
        errors.phone_number = 'Philippines phone number must start with 09 (e.g., 09123456789)';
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
      // Static pharmacy login - simulate successful authentication
      setSuccessMessage('Login successful! Redirecting to dashboard...');
      console.log('Pharmacy login successful (static mode)');
      
      // Store user info - static data
      const userData = {
        id: 2,
        email: loginData.email,
        username: 'pharmacy_admin',
        first_name: 'Pharmacy',
        last_name: 'Admin',
        user_type: 'pharmacy'
      };
      
      const profileData = {
        id: 2,
        user_id: 2,
        first_name: 'Pharmacy',
        last_name: 'Admin',
        phone_number: '09123456789',
        address: 'Pharmacy Street',
        city: 'Manila',
        state: 'NCR',
        postal_code: '1000',
        user_type: 'pharmacy',
        pharmacy_name: 'MedFinder Pharmacy',
        license_number: 'PHA2024001'
      };
      
      sessionStorage.setItem('user', JSON.stringify(userData));
      sessionStorage.setItem('profile', JSON.stringify(profileData));
      
      setTimeout(() => navigate('/pharmacy/dashboard'), 1500);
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
      // Static pharmacy signup - simulate successful account creation
      setSuccessMessage('Pharmacy registered successfully! Logging you in...');
      console.log('Pharmacy signup successful (static mode)');
      
      // Store user info - static data
      const userData = {
        id: Math.random(),
        email: signupData.email,
        username: signupData.username,
        first_name: signupData.first_name,
        last_name: signupData.last_name,
        user_type: 'pharmacy'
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
        user_type: 'pharmacy',
        pharmacy_name: signupData.pharmacy_name,
        license_number: signupData.license_number
      };
      
      sessionStorage.setItem('user', JSON.stringify(userData));
      sessionStorage.setItem('profile', JSON.stringify(profileData));
      
      setTimeout(() => navigate('/pharmacy/dashboard'), 1500);
    } catch (error) {
      setErrorMessage(error.message || 'Registration failed. Please try again.');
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
          <h1>MedFinder Pro</h1>
          <p>Manage your pharmacy inventory and connect with customers</p>
          
          <div className="features">
            <div className="feature-item">
              <div className="feature-icon">📦</div>
              <div className="feature-text">
                <strong>Inventory Management</strong> - Track medicines and stock levels
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">💰</div>
              <div className="feature-text">
                <strong>Pricing Control</strong> - Set competitive prices for your medicines
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📊</div>
              <div className="feature-text">
                <strong>Analytics Dashboard</strong> - Monitor sales and customer searches
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Form */}
        <div className="auth-right">
          <div className="logo-section">
            <div className="logo-text">Pharmacy Portal</div>
            <div className="logo-subtext">Manage your pharmacy business</div>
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
              Register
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
                  New pharmacy?{' '}
                  <a onClick={() => {
                    setIsLogin(false);
                    setFormErrors({});
                  }}>
                    Register here
                  </a>
                </p>
              </div>

              <div className={`form-group ${formErrors.email ? 'error' : ''}`}>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="your@pharmacy.com"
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
                <h2>Register Pharmacy</h2>
                <p>
                  Already registered?{' '}
                  <a onClick={() => {
                    setIsLogin(true);
                    setFormErrors({});
                  }}>
                    Login
                  </a>
                </p>
              </div>

              {/* Pharmacy Details Section */}
              <h3 style={{ marginTop: '20px', marginBottom: '15px', fontSize: '14px', color: '#1F2937' }}>
                Pharmacy Information
              </h3>

              <div className="form-group">
                <label>Pharmacy Name *</label>
                <input
                  type="text"
                  name="pharmacy_name"
                  placeholder="Your Pharmacy Name"
                  value={signupData.pharmacy_name}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.pharmacy_name ? 'error' : ''}
                />
                {formErrors.pharmacy_name && <div className="form-error">{formErrors.pharmacy_name}</div>}
              </div>

              <div className="form-group">
                <label>License Number *</label>
                <input
                  type="text"
                  name="license_number"
                  placeholder="License Number"
                  value={signupData.license_number}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.license_number ? 'error' : ''}
                />
                {formErrors.license_number && <div className="form-error">{formErrors.license_number}</div>}
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone_number"
                  placeholder="09XXXXXXXXX (11 digits)"
                  value={signupData.phone_number}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.phone_number ? 'error' : ''}
                />
                {formErrors.phone_number && <div className="form-error">{formErrors.phone_number}</div>}
              </div>

              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  name="address"
                  placeholder="Street Address"
                  value={signupData.address}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.address ? 'error' : ''}
                />
                {formErrors.address && <div className="form-error">{formErrors.address}</div>}
              </div>

              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  placeholder="Mumbai"
                  value={signupData.city}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.city ? 'error' : ''}
                />
                {formErrors.city && <div className="form-error">{formErrors.city}</div>}
              </div>

              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  placeholder="Maharashtra"
                  value={signupData.state}
                  onChange={handleSignupChange}
                  disabled={loading}
                />
              </div>

              {/* Contact Person Section */}
              <h3 style={{ marginTop: '20px', marginBottom: '15px', fontSize: '14px', color: '#1F2937' }}>
                Contact Person
              </h3>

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
                  placeholder="your@pharmacy.com"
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
                  placeholder="pharmacyname"
                  value={signupData.username}
                  onChange={handleSignupChange}
                  disabled={loading}
                  className={formErrors.username ? 'error' : ''}
                />
                {formErrors.username && <div className="form-error">{formErrors.username}</div>}
              </div>

              {/* Credentials Section */}
              <h3 style={{ marginTop: '20px', marginBottom: '15px', fontSize: '14px', color: '#1F2937' }}>
                Login Credentials
              </h3>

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
                  {loading ? <span className="loading"></span> : 'Register Pharmacy'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default PharmacyAuth;
