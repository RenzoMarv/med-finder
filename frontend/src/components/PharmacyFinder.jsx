import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CapsuleLogo from './CapsuleLogo';
import '../styles/pharmacy-finder.css';

export const PharmacyFinder = () => {
  const navigate = useNavigate();
  const [allPharmacies, setAllPharmacies] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [view, setView] = useState('location'); // 'location', 'pharmacies', 'medicines', 'detail'

  // Check if user is logged in
  useEffect(() => {
    const user = sessionStorage.getItem('user');
    if (!user) {
      navigate('/customer/login');
      return;
    }
    setLoading(false);
  }, [navigate]);

  // Fetch all pharmacies and extract unique cities
  useEffect(() => {
    fetchPharmacies();
  }, []);

  const fetchPharmacies = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/pharmacies/', {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch pharmacies');
      const data = await response.json();
      
      // Handle both array and paginated responses
      const pharmaciesList = Array.isArray(data) ? data : (data.results || []);
      setAllPharmacies(pharmaciesList);
      setPharmacies(pharmaciesList);
      
      // Extract unique cities
      const uniqueCities = [...new Set(pharmaciesList.map(p => p.city))].filter(Boolean).sort();
      setCities(uniqueCities);
    } catch (error) {
      console.error('Error fetching pharmacies:', error);
    }
  };

  const handleCitySelect = (city) => {
    setSelectedCity(city);
    const pharmaciesInCity = allPharmacies.filter(p => p.city === city);
    setPharmacies(pharmaciesInCity);
    setView('pharmacies');
  };

  const handlePharmacySelect = async (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    await fetchPharmacyInventory(pharmacy.id);
    setView('medicines');
  };

  const fetchPharmacyInventory = async (pharmacyId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/inventory/?pharmacy=${pharmacyId}`, {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch inventory');
      const data = await response.json();
      // Handle both array and paginated responses
      const inventoryList = Array.isArray(data) ? data : (data.results || []);
      setInventory(inventoryList);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  const filteredInventory = inventory.filter(item => {
    const medicineNameMatch = item.medicine_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const medicineGenericMatch = item.medicine_generic_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return medicineNameMatch || medicineGenericMatch;
  });

  const handleMedicineSelect = (medicine) => {
    setSelectedMedicine(medicine);
    setView('detail');
  };

  const getStockStatus = (quantity) => {
    if (quantity === 0) return { label: 'Out of Stock', class: 'out-of-stock' };
    if (quantity < 10) return { label: 'Low Stock', class: 'low-stock' };
    return { label: 'In Stock', class: 'in-stock' };
  };

  const handleBack = () => {
    if (view === 'detail') setView('medicines');
    else if (view === 'medicines') {
      setSelectedPharmacy(null);
      setInventory([]);
      setView('pharmacies');
    } else if (view === 'pharmacies') {
      setSelectedCity('');
      setPharmacies(allPharmacies);
      setView('location');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('profile');
    navigate('/customer/login');
  };

  if (loading) {
    return <div className="finder-loading">Loading...</div>;
  }

  return (
    <div className="finder-container">
      {/* Header */}
      <header className="finder-header">
        <div className="finder-header-left">
          <CapsuleLogo size={50} />
          <h1 className="finder-title">MedFinder - Pharmacy Locator</h1>
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {/* Main Content */}
      <main className="finder-main">
        {/* Back Button */}
        {view !== 'location' && (
          <button className="btn-back" onClick={handleBack}>
            ← Back
          </button>
        )}

        {/* Location Selection View */}
        {view === 'location' && (
          <section className="location-section">
            <div className="location-header">
              <h2>Select Your Location</h2>
              <p>Choose a city to find nearby pharmacies</p>
            </div>

            <div className="cities-grid">
              {cities.map((city) => (
                <button
                  key={city}
                  className="city-card"
                  onClick={() => handleCitySelect(city)}
                >
                  <div className="city-icon">📍</div>
                  <div className="city-name">{city}</div>
                  <div className="pharmacy-count">
                    {allPharmacies.filter(p => p.city === city).length} pharmacies
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Pharmacies View */}
        {view === 'pharmacies' && (
          <section className="pharmacies-section">
            <div className="section-header">
              <h2>Pharmacies in {selectedCity}</h2>
              <p>{pharmacies.length} pharmacies available</p>
            </div>

            <div className="pharmacies-list">
              {pharmacies.map((pharmacy) => (
                <div key={pharmacy.id} className="pharmacy-card">
                  <div className="pharmacy-info">
                    <h3 className="pharmacy-name">💊 {pharmacy.name}</h3>
                    <p className="pharmacy-address">📍 {pharmacy.address}</p>
                    <p className="pharmacy-contact">📞 {pharmacy.contact_phone}</p>
                    {pharmacy.latitude && pharmacy.longitude && (
                      <p className="pharmacy-coordinates">
                        Coordinates: {pharmacy.latitude}, {pharmacy.longitude}
                      </p>
                    )}
                  </div>
                  <button
                    className="btn-view-inventory"
                    onClick={() => handlePharmacySelect(pharmacy)}
                  >
                    View Medicines
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Medicines View */}
        {view === 'medicines' && (
          <section className="medicines-section">
            <div className="section-header">
              <h2>Medicines at {selectedPharmacy?.name}</h2>
              <p className="pharmacy-details">
                📍 {selectedPharmacy?.address} | 📞 {selectedPharmacy?.contact_phone}
              </p>
            </div>

            {/* Search Bar */}
            <div className="search-container">
              <div className="search-wrapper">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search medicines by name or generic name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Medicines Grid */}
            {filteredInventory.length > 0 ? (
              <div className="medicines-grid">
                {filteredInventory.map((item) => {
                  const stockStatus = getStockStatus(item.quantity);
                  return (
                    <div key={item.id} className="medicine-card">
                      <div className="medicine-header">
                        <span className={`stock-badge ${stockStatus.class}`}>
                          {stockStatus.label}
                        </span>
                      </div>
                      <div className="medicine-body">
                        <h4 className="medicine-name">{item.medicine_name}</h4>
                        <p className="medicine-brand">Brand: {item.medicine_brand}</p>
                        <p className="medicine-strength">
                          Strength: {item.medicine_strength || 'N/A'}
                        </p>
                        <p className="medicine-quantity">
                          Available: <strong>{item.quantity} units</strong>
                        </p>
                        <div className="medicine-pricing">
                          <div className="price-item">
                            <span className="price-label">₱</span>
                            <span className="price-value">{item.selling_price}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        className="btn-view-details"
                        onClick={() => handleMedicineSelect(item)}
                      >
                        View Details
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="no-results">
                <p>No medicines found matching your search.</p>
              </div>
            )}
          </section>
        )}

        {/* Medicine Detail View */}
        {view === 'detail' && selectedMedicine && (
          <section className="detail-section">
            <div className="detail-card">
              <div className="detail-header">
                <h2>{selectedMedicine.medicine_name}</h2>
                <span className={`stock-badge ${getStockStatus(selectedMedicine.quantity).class}`}>
                  {getStockStatus(selectedMedicine.quantity).label}
                </span>
              </div>

              <div className="detail-body">
                <div className="detail-section-group">
                  <h3>Basic Information</h3>
                  <div className="detail-row">
                    <span className="detail-label">Brand:</span>
                    <span className="detail-value">{selectedMedicine.medicine_brand}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Generic Name:</span>
                    <span className="detail-value">
                      {selectedMedicine.medicine_generic_name || 'N/A'}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Strength:</span>
                    <span className="detail-value">
                      {selectedMedicine.medicine_strength || 'N/A'}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Category:</span>
                    <span className="detail-value">{selectedMedicine.medicine_category || 'N/A'}</span>
                  </div>
                </div>

                <div className="detail-section-group">
                  <h3>Description</h3>
                  <p className="detail-description">
                    {selectedMedicine.medicine_indication || 'No description available'}
                  </p>
                </div>

                <div className="detail-section-group">
                  <h3>Composition</h3>
                  <p className="detail-description">
                    {selectedMedicine.medicine_composition || 'No composition information available'}
                  </p>
                </div>

                <div className="detail-section-group">
                  <h3>Pricing & Availability</h3>
                  <div className="detail-row">
                    <span className="detail-label">Price per Unit:</span>
                    <span className="detail-value price">₱{selectedMedicine.selling_price}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Cost Price:</span>
                    <span className="detail-value">₱{selectedMedicine.cost_price}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Available Stock:</span>
                    <span className="detail-value quantity">
                      {selectedMedicine.quantity} units
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Batch Number:</span>
                    <span className="detail-value">
                      {selectedMedicine.batch_number || 'N/A'}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Expiry Date:</span>
                    <span className="detail-value">
                      {selectedMedicine.expiry_date || 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="detail-section-group">
                  <h3>Pharmacy Information</h3>
                  <div className="detail-row">
                    <span className="detail-label">Pharmacy:</span>
                    <span className="detail-value">{selectedPharmacy?.name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Address:</span>
                    <span className="detail-value">{selectedPharmacy?.address}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Contact:</span>
                    <span className="detail-value">{selectedPharmacy?.contact_phone}</span>
                  </div>
                </div>

                {selectedMedicine.medicine_contraindication && (
                  <div className="detail-section-group warning">
                    <h3>⚠️ Contraindications</h3>
                    <p className="detail-description">
                      {selectedMedicine.medicine_contraindication}
                    </p>
                  </div>
                )}

                {selectedMedicine.medicine_side_effects && (
                  <div className="detail-section-group">
                    <h3>Side Effects</h3>
                    <p className="detail-description">
                      {selectedMedicine.medicine_side_effects}
                    </p>
                  </div>
                )}
              </div>

              <div className="detail-actions">
                <button className="btn-contact-pharmacy">
                  📞 Contact Pharmacy
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default PharmacyFinder;
