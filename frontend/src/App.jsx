import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import CustomerAuth from './components/auth/CustomerAuth';
import PharmacyAuth from './components/auth/PharmacyAuth';
import CustomerDashboard from './components/CustomerDashboard';
import PharmacyFinderStatic from './components/PharmacyFinderStatic';
import PharmacyDashboard from './components/PharmacyDashboard';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Customer Routes */}
        <Route path="/customer/login" element={<CustomerAuth />} />
        <Route path="/customer/signup" element={<CustomerAuth />} />
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/customer/pharmacy-finder" element={<PharmacyFinderStatic />} />
        
        {/* Pharmacy Routes */}
        <Route path="/pharmacy/login" element={<PharmacyAuth />} />
        <Route path="/pharmacy/register" element={<PharmacyAuth />} />
        <Route path="/pharmacy/dashboard" element={<PharmacyDashboard />} />
        
        {/* Landing/Home Route */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

// Landing Page Component
function LandingPage() {
  return (
    <div style={styles.container}>
      <nav style={styles.navbar}>
        <div style={styles.navContent}>
          <div style={styles.logo}>💊 MedFinder</div>
          <div style={styles.navLinks}>
            <a href="/customer/login" style={styles.navLink}>
              Customer Login
            </a>
            <a href="/customer/signup" style={styles.navLink}>
              Customer Sign Up
            </a>
            <a href="/pharmacy/login" style={styles.navLink}>
              Pharmacy Login
            </a>
            <a href="/pharmacy/register" style={styles.navLink}>
              Pharmacy Register
            </a>
          </div>
        </div>
      </nav>

      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Find Medicines & Medical Supplies Near You</h1>
          <p style={styles.heroSubtitle}>
            Search, compare prices, and find the nearest pharmacy with real-time availability
          </p>
          <div style={styles.ctaButtons}>
            <a href="/customer/signup" style={{ ...styles.button, ...styles.buttonPrimary }}>
              Get Started as Customer
            </a>
            <a href="/pharmacy/register" style={{ ...styles.button, ...styles.buttonSecondary }}>
              Register Your Pharmacy
            </a>
          </div>
        </div>
      </section>

      <section style={styles.features}>
        <h2 style={styles.sectionTitle}>Why Choose MedFinder?</h2>
        <div style={styles.featureGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🔍</div>
            <h3>Smart Search</h3>
            <p>Find medicines by name, brand, or category instantly</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📍</div>
            <h3>Location Based</h3>
            <p>Discover nearby pharmacies with real-time availability</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>💰</div>
            <h3>Best Prices</h3>
            <p>Compare prices and get the best deals in your area</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>⏱️</div>
            <h3>Quick Access</h3>
            <p>Get instant access to medicine information and availability</p>
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <p>&copy; 2026 MedFinder. All rights reserved.</p>
      </footer>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#F3F4F6',
  },
  navbar: {
    backgroundColor: '#3B82F6',
    color: 'white',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  navContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
  },
  navLinks: {
    display: 'flex',
    gap: '20px',
  },
  navLink: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '14px',
    transition: 'opacity 0.3s',
    cursor: 'pointer',
  },
  hero: {
    backgroundColor: 'linear-gradient(135deg, #3B82F6 0%, #1E40AF 100%)',
    color: 'white',
    padding: '80px 20px',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  heroTitle: {
    fontSize: '48px',
    fontWeight: 'bold',
    marginBottom: '20px',
  },
  heroSubtitle: {
    fontSize: '18px',
    marginBottom: '40px',
    opacity: 0.9,
  },
  ctaButtons: {
    display: 'flex',
    gap: '20px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  button: {
    padding: '12px 32px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'inline-block',
  },
  buttonPrimary: {
    backgroundColor: 'white',
    color: '#3B82F6',
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    color: 'white',
    border: '2px solid white',
  },
  features: {
    maxWidth: '1200px',
    margin: '80px auto',
    padding: '0 20px',
  },
  sectionTitle: {
    fontSize: '36px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '50px',
    color: '#1F2937',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '30px',
  },
  featureCard: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
    transition: 'transform 0.3s ease',
  },
  featureIcon: {
    fontSize: '48px',
    marginBottom: '15px',
  },
  footer: {
    backgroundColor: '#1F2937',
    color: 'white',
    textAlign: 'center',
    padding: '30px',
    marginTop: '80px',
  },
};

export default App;
