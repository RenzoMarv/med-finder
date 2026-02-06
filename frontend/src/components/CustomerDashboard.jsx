import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CapsuleLogo from './CapsuleLogo';
import '../styles/dashboard.css';

export const CustomerDashboard = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [allMedicines, setAllMedicines] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [stockFilter, setStockFilter] = useState('all'); // all, in-stock, low-stock, out-of-stock
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  // Load user info from sessionStorage
  useEffect(() => {
    const profile = sessionStorage.getItem('profile');
    if (!profile) {
      navigate('/customer/login');
      return;
    }
    setUser(JSON.parse(profile));
  }, [navigate]);

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
    fetchAllMedicines();
    fetchInventory();
    fetchPharmacies();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/categories/', {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const data = await response.json();
      setCategories(data.results || data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllMedicines = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/medicines/', {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const data = await response.json();
      setAllMedicines(data.results || data || []);
    } catch (error) {
      console.error('Failed to fetch medicines:', error);
      setAllMedicines([]);
    }
  };

  const fetchInventory = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/inventory/', {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const data = await response.json();
      setInventory(data.results || data || []);
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
      setInventory([]);
    }
  };

  const fetchPharmacies = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/pharmacies/', {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const data = await response.json();
      setPharmacies(data.results || data || []);
    } catch (error) {
      console.error('Failed to fetch pharmacies:', error);
      setPharmacies([]);
    }
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (!query.trim()) {
      setMedicines([]);
      setSelectedCategory(null);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:8000/api/medicines/?search=${encodeURIComponent(query)}`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        }
      );
      const data = await response.json();
      setMedicines(data.results || data || []);
    } catch (error) {
      console.error('Failed to search medicines:', error);
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = async (categoryId, categoryName) => {
    setSelectedCategory(categoryName);
    setSearchQuery('');

    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:8000/api/medicines/?category=${categoryId}`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        }
      );
      const data = await response.json();
      setMedicines(data.results || data || []);
    } catch (error) {
      console.error('Failed to fetch medicines:', error);
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('profile');
    navigate('/customer/login');
  };

  const handleMedicineClick = (medicineId) => {
    navigate(`/medicine/${medicineId}`);
  };

  // Get stock quantity for a medicine
  const getStockForMedicine = (medicineId) => {
    const medicineInventories = inventory.filter(inv => inv.medicine === medicineId);
    const totalStock = medicineInventories.reduce((sum, inv) => sum + (inv.quantity || 0), 0);
    return totalStock;
  };

  // Get inventory details for a medicine (by pharmacy)
  const getInventoryForMedicine = (medicineId) => {
    return inventory.filter(inv => inv.medicine === medicineId);
  };

  // Get pharmacy details
  const getPharmacy = (pharmacyId) => {
    return pharmacies.find(p => p.id === pharmacyId);
  };

  // Determine stock status
  const getStockStatus = (quantity, minimumStock) => {
    if (quantity === 0) return { status: 'Out of Stock', color: 'danger' };
    if (quantity <= minimumStock) return { status: 'Low Stock', color: 'warning' };
    return { status: 'In Stock', color: 'success' };
  };

  // Filter medicines by stock status
  const getFilteredInventory = () => {
    let filtered = allMedicines.map(med => {
      const medicineInventories = getInventoryForMedicine(med.id);
      const totalStock = medicineInventories.reduce((sum, inv) => sum + (inv.quantity_in_stock || 0), 0);
      return {
        medicine: med,
        inventories: medicineInventories,
        totalStock: totalStock,
      };
    });

    if (stockFilter === 'in-stock') {
      filtered = filtered.filter(item => item.totalStock > 10);
    } else if (stockFilter === 'low-stock') {
      filtered = filtered.filter(item => item.totalStock > 0 && item.totalStock <= 10);
    } else if (stockFilter === 'out-of-stock') {
      filtered = filtered.filter(item => item.totalStock === 0);
    }

    return filtered;
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <CapsuleLogo size={50} />
          <div className="header-title">
            <h1>MedFinder</h1>
            <p>Find Medicines Near You</p>
          </div>
        </div>
        <div className="header-right">
          {user && <span className="user-name">Hello, {user.first_name}!</span>}
          <button className="btn-finder" onClick={() => navigate('/customer/pharmacy-finder')}>
            🗺️ Find Pharmacies
          </button>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="welcome-section">
        <h2 className="welcome-title">WELCOME!</h2>
        <p className="welcome-subtitle">
          Search for medicines or browse by category to find what you need
        </p>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search medicines by name, brand, or composition..."
            value={searchQuery}
            onChange={handleSearch}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        {/* Categories Section */}
        <div className="categories-section">
          <h3 className="section-title">Browse by Category</h3>
          {loading && !medicines.length ? (
            <div className="loading-spinner">Loading...</div>
          ) : (
            <div className="categories-grid">
              {categories.length > 0 ? (
                categories.map((category) => (
                  <div
                    key={category.id}
                    className={`category-card ${
                      selectedCategory === category.name ? 'active' : ''
                    }`}
                    onClick={() => handleCategoryClick(category.id, category.name)}
                  >
                    <div className="category-icon">💊</div>
                    <div className="category-name">{category.name}</div>
                    <div className="category-count">
                      {category.medicine_count || 0} medicines
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-data">No categories available</div>
              )}
            </div>
          )}
        </div>

        {/* Medicines Section */}
        {(searchQuery || selectedCategory) && (
          <div className="medicines-section">
            <h3 className="section-title">
              {selectedCategory ? `${selectedCategory} Medicines` : 'Search Results'}
            </h3>
            {loading ? (
              <div className="loading-spinner">Loading medicines...</div>
            ) : medicines.length > 0 ? (
              <div className="medicines-list">
                {medicines.map((medicine) => (
                  <div
                    key={medicine.id}
                    className="medicine-card"
                    onClick={() => handleMedicineClick(medicine.id)}
                  >
                    <div className="medicine-header">
                      <h4 className="medicine-name">{medicine.name}</h4>
                      <span className="medicine-brand">{medicine.brand}</span>
                    </div>
                    <div className="medicine-details">
                      <p className="medicine-strength">
                        <strong>Strength:</strong> {medicine.strength || 'N/A'}
                      </p>
                      <p className="medicine-dosage">
                        <strong>Dosage:</strong> {medicine.dosage || 'N/A'}
                      </p>
                    </div>
                    <div className="medicine-composition">
                      <strong>Composition:</strong> {medicine.composition || 'N/A'}
                    </div>
                    <div className="medicine-footer">
                      <button className="btn-view-details">View Details</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data">
                No medicines found. Try searching for something else.
              </div>
            )}
          </div>
        )}

        {/* All Medicines Table */}
        <div className="medicines-table-section">
          <h3 className="section-title">All Available Medicines Inventory</h3>
          {loading ? (
            <div className="loading-spinner">Loading medicines...</div>
          ) : allMedicines.length > 0 ? (
            <div className="table-wrapper">
              <table className="medicines-table">
                <thead>
                  <tr>
                    <th>Medicine Name</th>
                    <th>Brand</th>
                    <th>Strength</th>
                    <th>Available Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allMedicines.map((medicine) => {
                    const stock = getStockForMedicine(medicine.id);
                    const stockStatus = stock > 10 ? 'In Stock' : stock > 0 ? 'Low Stock' : 'Out of Stock';
                    const statusColor = stock > 10 ? 'success' : stock > 0 ? 'warning' : 'danger';
                    
                    return (
                      <tr key={medicine.id} className="medicine-row">
                        <td className="medicine-name-cell">
                          <strong>{medicine.name}</strong>
                        </td>
                        <td className="medicine-brand-cell">{medicine.brand || 'N/A'}</td>
                        <td className="medicine-strength-cell">{medicine.strength || 'N/A'}</td>
                        <td className="stock-cell">
                          <span className="stock-badge">{stock} units</span>
                        </td>
                        <td className="status-cell">
                          <span className={`status-badge status-${statusColor}`}>
                            {stockStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-data">No medicines available in inventory</div>
          )}
        </div>

        {/* Inventory Stock Status View */}
        <div className="inventory-stock-section">
          <h3 className="section-title">Medicine Stock Status by Pharmacy</h3>
          
          <div className="stock-filter-controls">
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${stockFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStockFilter('all')}
              >
                All Items
              </button>
              <button 
                className={`filter-btn ${stockFilter === 'in-stock' ? 'active' : ''}`}
                onClick={() => setStockFilter('in-stock')}
              >
                ✓ In Stock
              </button>
              <button 
                className={`filter-btn ${stockFilter === 'low-stock' ? 'active' : ''}`}
                onClick={() => setStockFilter('low-stock')}
              >
                ⚠ Low Stock
              </button>
              <button 
                className={`filter-btn ${stockFilter === 'out-of-stock' ? 'active' : ''}`}
                onClick={() => setStockFilter('out-of-stock')}
              >
                ✕ Out of Stock
              </button>
            </div>
          </div>

          {getFilteredInventory().length > 0 ? (
            <div className="stock-list">
              {getFilteredInventory().map(item => {
                const { status, color } = getStockStatus(item.totalStock, 10);
                
                return (
                  <div key={item.medicine.id} className="stock-card">
                    <div className="stock-card-header">
                      <div className="medicine-info">
                        <h4 className="medicine-title">{item.medicine.name}</h4>
                        <div className="medicine-meta">
                          <span className="brand">{item.medicine.brand}</span>
                          <span className="strength">{item.medicine.strength}</span>
                        </div>
                      </div>
                      <div className={`stock-status status-${color}`}>
                        <div className="status-value">{item.totalStock} units</div>
                        <div className="status-label">{status}</div>
                      </div>
                    </div>

                    <div className="pharmacy-locations">
                      <div className="pharmacy-header">Available at Pharmacies:</div>
                      {item.inventories.length > 0 ? (
                        <div className="pharmacy-list">
                          {item.inventories.map(inv => {
                            const pharmacy = getPharmacy(inv.pharmacy);
                            const invStatus = getStockStatus(inv.quantity_in_stock, inv.minimum_stock_level);
                            
                            return (
                              <div key={inv.id} className="pharmacy-item">
                                <div className="pharmacy-name">
                                  {pharmacy ? pharmacy.name : 'Unknown Pharmacy'}
                                </div>
                                <div className="pharmacy-stock">
                                  <span className={`stock-indicator status-${invStatus.color}`}>
                                    {inv.quantity_in_stock} units
                                  </span>
                                  <span className="pharmacy-city">
                                    {pharmacy ? `📍 ${pharmacy.city}` : ''}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="no-pharmacy">No pharmacies currently stock this medicine</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-data">No medicines match the selected stock filter</div>
          )}
        </div>
      </div>
    </div>
  );

};

export default CustomerDashboard;
