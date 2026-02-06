import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CapsuleLogo from './CapsuleLogo';
import '../styles/pharmacy-finder.css';

// Static data for Sorsogon pharmacies and medicines
const STATIC_PHARMACIES = [
  {
    id: 1,
    name: 'Bulan Medical Pharmacy',
    city: 'Bulan',
    address: '123 Main Street, Bulan',
    state: 'Sorsogon',
    contact_phone: '09123456001',
    latitude: 12.7923,
    longitude: 123.7627,
  },
  {
    id: 2,
    name: 'Matnog Health Center Pharmacy',
    city: 'Matnog',
    address: '456 National Road, Matnog',
    state: 'Sorsogon',
    contact_phone: '09123456002',
    latitude: 12.7333,
    longitude: 124.0667,
  },
  {
    id: 3,
    name: 'Sta. Magdalena Drugstore',
    city: 'Sta. Magdalena',
    address: '789 Provincial Road, Sta. Magdalena',
    state: 'Sorsogon',
    contact_phone: '09123456003',
    latitude: 12.8667,
    longitude: 124.0667,
  },
  {
    id: 4,
    name: 'Irosin Care Pharmacy',
    city: 'Irosin',
    address: '321 Health Avenue, Irosin',
    state: 'Sorsogon',
    contact_phone: '09123456004',
    latitude: 12.6667,
    longitude: 124.0667,
  },
  {
    id: 5,
    name: 'Casiguran Wellness Pharmacy',
    city: 'Casiguran',
    address: '654 Wellness Street, Casiguran',
    state: 'Sorsogon',
    contact_phone: '09123456005',
    latitude: 12.9667,
    longitude: 124.0167,
  },
];

const STATIC_MEDICINES = [
  {
    id: 1,
    name: 'Amoxicillin',
    brand: 'Amoxil',
    generic_name: 'Amoxicillin Trihydrate',
    strength: '500mg',
    category: 'Antibiotics',
    composition: 'Amoxicillin Trihydrate 500mg',
    indication: 'Treatment of bacterial infections including ear, nose, and throat infections',
    side_effects: 'Allergic reactions, diarrhea, nausea',
    contraindication: 'Not for patients allergic to penicillin',
  },
  {
    id: 2,
    name: 'Ibuprofen',
    brand: 'Advil',
    generic_name: 'Ibuprofen',
    strength: '200mg',
    category: 'Pain Relief',
    composition: 'Ibuprofen 200mg',
    indication: 'Relief of pain, fever, and inflammation',
    side_effects: 'Stomach upset, heartburn, headache',
    contraindication: 'Not for patients with ulcers or bleeding disorders',
  },
  {
    id: 3,
    name: 'Paracetamol',
    brand: 'Tylenol',
    generic_name: 'Paracetamol',
    strength: '500mg',
    category: 'Pain Relief',
    composition: 'Paracetamol 500mg',
    indication: 'Pain relief and fever reduction',
    side_effects: 'Rare, generally well tolerated',
    contraindication: 'Liver disease',
  },
  {
    id: 4,
    name: 'Cetirizine',
    brand: 'Allertec',
    generic_name: 'Cetirizine Hydrochloride',
    strength: '10mg',
    category: 'Allergy Relief',
    composition: 'Cetirizine HCl 10mg',
    indication: 'Relief of allergies, hay fever, and hives',
    side_effects: 'Drowsiness, dry mouth',
    contraindication: 'Kidney disease',
  },
  {
    id: 5,
    name: 'Vitamin C',
    brand: 'Generic',
    generic_name: 'Ascorbic Acid',
    strength: '500mg',
    category: 'Vitamins & Supplements',
    composition: 'Ascorbic Acid 500mg',
    indication: 'Immune system support and antioxidant protection',
    side_effects: 'None at recommended doses',
    contraindication: 'None known',
  },
  {
    id: 6,
    name: 'Omeprazole',
    brand: 'PriloSec',
    generic_name: 'Omeprazole',
    strength: '20mg',
    category: 'Digestive Health',
    composition: 'Omeprazole 20mg',
    indication: 'Treatment of acid reflux and heartburn',
    side_effects: 'Headache, abdominal pain',
    contraindication: 'Not for long-term use beyond 14 days',
  },
  {
    id: 7,
    name: 'Loratadine',
    brand: 'RiteMed',
    generic_name: 'Loratadine',
    strength: '10mg',
    category: 'Allergy Relief',
    composition: 'Loratadine 10mg',
    indication: 'Non-drowsy relief of allergic symptoms',
    side_effects: 'Generally well tolerated',
    contraindication: 'Liver disease',
  },
  {
    id: 8,
    name: 'Metformin',
    brand: 'UNILAB',
    generic_name: 'Metformin Hydrochloride',
    strength: '500mg',
    category: 'Diabetes Management',
    composition: 'Metformin HCl 500mg',
    indication: 'Management of type 2 diabetes',
    side_effects: 'Diarrhea, abdominal upset, metallic taste',
    contraindication: 'Kidney disease, heart failure',
  },
];

// Generate inventory with varying stock levels per pharmacy
const generateInventory = (pharmacyId, medicineId) => {
  const baseQuantity = 50 + (medicineId * 5) + (pharmacyId * 3);
  return {
    id: `inv_${pharmacyId}_${medicineId}`,
    pharmacy_id: pharmacyId,
    medicine_id: medicineId,
    quantity_in_stock: baseQuantity,
    cost_price: 50 + (medicineId * 2.5),
    selling_price: (50 + (medicineId * 2.5)) * 1.5,
    batch_number: `BATCH_${pharmacyId}_${medicineId}`,
  };
};

export const PharmacyFinderStatic = () => {
  const navigate = useNavigate();
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [view, setView] = useState('location'); // 'location', 'pharmacies', 'medicines', 'detail'
  const [searchQuery, setSearchQuery] = useState('');

  // Check if user is logged in
  useEffect(() => {
    const user = sessionStorage.getItem('user');
    if (!user) {
      navigate('/customer/login');
    }
  }, [navigate]);

  const handleCitySelect = (city) => {
    setSelectedCity(city);
    setView('pharmacies');
  };

  const handlePharmacySelect = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setView('medicines');
  };

  const handleMedicineSelect = (medicine) => {
    setSelectedMedicine(medicine);
    setView('detail');
  };

  const filteredMedicines = STATIC_MEDICINES.filter(med => {
    const query = searchQuery.toLowerCase();
    return (
      med.name.toLowerCase().includes(query) ||
      med.generic_name.toLowerCase().includes(query) ||
      med.brand.toLowerCase().includes(query)
    );
  });

  const getStockStatus = (quantity) => {
    if (quantity === 0) return { label: 'Out of Stock', class: 'out-of-stock' };
    if (quantity < 10) return { label: 'Low Stock', class: 'low-stock' };
    return { label: 'In Stock', class: 'in-stock' };
  };

  const handleBack = () => {
    if (view === 'detail') {
      setSelectedMedicine(null);
      setView('medicines');
    } else if (view === 'medicines') {
      setSelectedPharmacy(null);
      setView('pharmacies');
    } else if (view === 'pharmacies') {
      setSelectedCity('');
      setView('location');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('profile');
    navigate('/customer/login');
  };

  const cities = [...new Set(STATIC_PHARMACIES.map(p => p.city))].sort();
  const pharmaciesInCity = STATIC_PHARMACIES.filter(p => p.city === selectedCity);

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
              <p>Choose a city to find available pharmacies</p>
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
                    {STATIC_PHARMACIES.filter(p => p.city === city).length} pharmacy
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
              <p>{pharmaciesInCity.length} pharmacy available</p>
            </div>

            <div className="pharmacies-list">
              {pharmaciesInCity.map((pharmacy) => (
                <div key={pharmacy.id} className="pharmacy-card">
                  <div className="pharmacy-info">
                    <h3 className="pharmacy-name">💊 {pharmacy.name}</h3>
                    <p className="pharmacy-address">📍 {pharmacy.address}</p>
                    <p className="pharmacy-contact">📞 {pharmacy.contact_phone}</p>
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
                📍 {selectedPharmacy?.address}
              </p>
            </div>

            {/* Search Bar */}
            <div className="search-container">
              <div className="search-wrapper">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search medicines by name, brand, or generic name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Medicines Grid */}
            {filteredMedicines.length > 0 ? (
              <div className="medicines-grid">
                {filteredMedicines.map((medicine) => {
                  const inv = generateInventory(selectedPharmacy.id, medicine.id);
                  const stockStatus = getStockStatus(inv.quantity_in_stock);
                  return (
                    <div key={medicine.id} className="medicine-card">
                      <div className="medicine-header">
                        <span className={`stock-badge ${stockStatus.class}`}>
                          {stockStatus.label}
                        </span>
                      </div>
                      <div className="medicine-body">
                        <h4 className="medicine-name">{medicine.name}</h4>
                        <p className="medicine-brand">Brand: {medicine.brand}</p>
                        <p className="medicine-strength">Strength: {medicine.strength}</p>
                        <p className="medicine-quantity">
                          Available: <strong>{inv.quantity_in_stock} units</strong>
                        </p>
                        <div className="medicine-pricing">
                          <div className="price-item">
                            <span className="price-label">₱</span>
                            <span className="price-value">{inv.selling_price.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        className="btn-view-details"
                        onClick={() => handleMedicineSelect({ ...medicine, ...inv })}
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
                <h2>{selectedMedicine.name}</h2>
                <span className={`stock-badge ${getStockStatus(selectedMedicine.quantity_in_stock).class}`}>
                  {getStockStatus(selectedMedicine.quantity_in_stock).label}
                </span>
              </div>

              <div className="detail-body">
                <div className="detail-section-group">
                  <h3>Basic Information</h3>
                  <div className="detail-row">
                    <span className="detail-label">Brand:</span>
                    <span className="detail-value">{selectedMedicine.brand}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Generic Name:</span>
                    <span className="detail-value">{selectedMedicine.generic_name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Strength:</span>
                    <span className="detail-value">{selectedMedicine.strength}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Category:</span>
                    <span className="detail-value">{selectedMedicine.category}</span>
                  </div>
                </div>

                <div className="detail-section-group">
                  <h3>Description</h3>
                  <p className="detail-description">
                    {selectedMedicine.indication}
                  </p>
                </div>

                <div className="detail-section-group">
                  <h3>Composition</h3>
                  <p className="detail-description">
                    {selectedMedicine.composition}
                  </p>
                </div>

                <div className="detail-section-group">
                  <h3>Pricing & Availability</h3>
                  <div className="detail-row">
                    <span className="detail-label">Price per Unit:</span>
                    <span className="detail-value price">₱{selectedMedicine.selling_price?.toFixed(2)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Cost Price:</span>
                    <span className="detail-value">₱{selectedMedicine.cost_price?.toFixed(2)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Available Stock:</span>
                    <span className="detail-value quantity">
                      {selectedMedicine.quantity_in_stock} units
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Batch Number:</span>
                    <span className="detail-value">{selectedMedicine.batch_number}</span>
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

                {selectedMedicine.contraindication && (
                  <div className="detail-section-group warning">
                    <h3>⚠️ Contraindications</h3>
                    <p className="detail-description">
                      {selectedMedicine.contraindication}
                    </p>
                  </div>
                )}

                {selectedMedicine.side_effects && (
                  <div className="detail-section-group">
                    <h3>Side Effects</h3>
                    <p className="detail-description">
                      {selectedMedicine.side_effects}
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

export default PharmacyFinderStatic;
