import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CapsuleLogo from './CapsuleLogo';
import '../styles/pharmacy-dashboard.css';

export const PharmacyDashboard = () => {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pharmacy, setPharmacy] = useState(null);
  const [pharmacyId, setPharmacyId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [brands, setBrands] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedInventoryId, setSelectedInventoryId] = useState(null);
  const [editingQuantity, setEditingQuantity] = useState(null);
  const [addFormData, setAddFormData] = useState({
    medicine: '',
    supplier: '',
    cost_price: '',
    selling_price: '',
    quantity_in_stock: '',
    minimum_stock_level: '10',
    reorder_quantity: '30',
    batch_number: '',
  });
  const [suppliers, setSuppliers] = useState([]);

  // Load pharmacy user info from sessionStorage and get pharmacy ID
  useEffect(() => {
    const profile = sessionStorage.getItem('profile');
    if (!profile) {
      navigate('/pharmacy/login');
      return;
    }
    const pharmacyData = JSON.parse(profile);
    setPharmacy(pharmacyData);
    
    // Fetch pharmacy object to get ID
    fetchPharmacyId(pharmacyData.pharmacy_name);
  }, [navigate]);

  const fetchPharmacyId = async (pharmacyName) => {
    try {
      const response = await fetch('http://localhost:8000/api/pharmacies/', {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const data = await response.json();
      const pharmacies = data.results || data || [];
      const currentPharmacy = pharmacies.find(p => p.name === pharmacyName);
      if (currentPharmacy) {
        setPharmacyId(currentPharmacy.id);
      }
    } catch (error) {
      console.error('Failed to fetch pharmacy ID:', error);
    }
  };

  // Fetch inventory and medicines when pharmacyId is available
  useEffect(() => {
    if (pharmacyId) {
      fetchData();
      fetchSuppliers();
    }
  }, [pharmacyId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch inventory for this pharmacy only
      const inventoryRes = await fetch(`http://localhost:8000/api/inventory/?pharmacy=${pharmacyId}`, {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const inventoryData = await inventoryRes.json();
      const items = inventoryData.results || inventoryData || [];
      setInventory(items);

      // Fetch medicines
      const medicinesRes = await fetch('http://localhost:8000/api/medicines/', {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const medicinesData = await medicinesRes.json();
      const allMedicines = medicinesData.results || medicinesData || [];
      setMedicines(allMedicines);

      // Extract unique brands
      const uniqueBrands = [...new Set(allMedicines.map(m => m.brand).filter(b => b))];
      setBrands(uniqueBrands.sort());
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/suppliers/', {
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const data = await response.json();
      setSuppliers(data.results || data || []);
    } catch (error) {
      console.error('Failed to fetch suppliers:', error);
    }
  };

  const handleAddFormChange = (e) => {
    const { name, value } = e.target;
    setAddFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    
    if (!addFormData.medicine || !addFormData.supplier || !addFormData.quantity_in_stock) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/api/inventory/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          medicine: parseInt(addFormData.medicine),
          supplier: parseInt(addFormData.supplier),
          pharmacy: pharmacyId,
          cost_price: parseFloat(addFormData.cost_price),
          selling_price: parseFloat(addFormData.selling_price),
          quantity_in_stock: parseInt(addFormData.quantity_in_stock),
          minimum_stock_level: parseInt(addFormData.minimum_stock_level),
          reorder_quantity: parseInt(addFormData.reorder_quantity),
          batch_number: addFormData.batch_number,
          is_available: true,
        })
      });

      if (response.ok) {
        const newItem = await response.json();
        setInventory([...inventory, newItem]);
        setShowAddModal(false);
        setAddFormData({
          medicine: '',
          supplier: '',
          cost_price: '',
          selling_price: '',
          quantity_in_stock: '',
          minimum_stock_level: '10',
          reorder_quantity: '30',
          batch_number: '',
        });
        alert('Medicine added to inventory successfully!');
      } else {
        const errorData = await response.json();
        alert('Error adding medicine: ' + (errorData.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Failed to add medicine:', error);
      alert('Error adding medicine: ' + error.message);
    }
  };

  const getMedicineDetails = (medicineId) => {
    return medicines.find(m => m.id === medicineId);
  };

  const filteredInventory = inventory.filter(item => {
    const medicine = getMedicineDetails(item.medicine);
    if (!medicine) return false;

    const matchesSearch =
      searchQuery === '' ||
      medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      medicine.brand.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesBrand = filterBrand === '' || medicine.brand === filterBrand;

    return matchesSearch && matchesBrand;
  });

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('profile');
    navigate('/pharmacy/login');
  };

  const handleDeleteInventory = async (inventoryId) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      try {
        const response = await fetch(`http://localhost:8000/api/inventory/${inventoryId}/`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });
        
        if (response.ok) {
          // Remove from state
          setInventory(inventory.filter(item => item.id !== inventoryId));
          alert('Inventory item deleted successfully');
        } else {
          alert('Failed to delete inventory item');
        }
      } catch (error) {
        console.error('Failed to delete inventory:', error);
        alert('Error deleting inventory item');
      }
    }
  };

  const handleUpdateStock = async (inventoryId, newQuantity) => {
    try {
      const response = await fetch(`http://localhost:8000/api/inventory/${inventoryId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ quantity_in_stock: parseInt(newQuantity) })
      });
      
      if (response.ok) {
        const updatedItem = await response.json();
        setInventory(inventory.map(item => item.id === inventoryId ? updatedItem : item));
        setEditingQuantity(null);
        alert('Stock updated successfully');
      } else {
        alert('Failed to update stock');
      }
    } catch (error) {
      console.error('Failed to update stock:', error);
      alert('Error updating stock');
    }
  };

  if (loading) {
    return (
      <div className="pharmacy-dashboard-container">
        <div className="loading-spinner">Loading inventory...</div>
      </div>
    );
  }

  return (
    <div className="pharmacy-dashboard-container">
      {/* Header */}
      <div className="pharmacy-header">
        <div className="header-left">
          <CapsuleLogo size={50} />
          <div className="header-title">
            <h1>MedFinder </h1>
            <p>Inventory Management</p>
          </div>
        </div>
        <div className="header-right">
          <div className="pharmacy-info">
            <div className="pharmacy-name">{pharmacy?.pharmacy_name}</div>
            <div className="pharmacy-license">License: {pharmacy?.license_number}</div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="pharmacy-content">
        {/* Page Title */}
        <div className="page-header">
          <h2 className="page-title">MedFinder View Page</h2>
          <p className="page-subtitle">
            Organized inventory management interface with comprehensive medicine details
          </p>
        </div>

        {/* Controls Section */}
        <div className="controls-section">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search by medicine name or brand..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>

          <div className="filter-box">
            <label>Filter by Brand:</label>
            <select
              value={filterBrand}
              onChange={(e) => setFilterBrand(e.target.value)}
              className="brand-select"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          <div className="stats-box">
            <div className="stat-item">
              <div className="stat-label">Total Items</div>
              <div className="stat-value">{filteredInventory.length}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">In Stock</div>
              <div className="stat-value">
                {filteredInventory.filter(item => item.quantity_in_stock > 0).length}
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Low Stock</div>
              <div className="stat-value">
                {filteredInventory.filter(item => item.quantity_in_stock > 0 && item.quantity_in_stock <= item.minimum_stock_level).length}
              </div>
            </div>
          </div>

          <button className="btn-add-inventory" onClick={() => setShowAddModal(true)}>
            ➕ Add Medicine
          </button>
        </div>

        {/* Inventory Table */}
        <div className="inventory-table-section">
          {filteredInventory.length > 0 ? (
            <div className="table-wrapper">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th className="col-image">Medicine Image</th>
                    <th className="col-pricing">Unit Pricing</th>
                    <th className="col-description">Comprehensive Description</th>
                    <th className="col-brand">Brand & Options</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInventory.map((item) => {
                    const medicine = getMedicineDetails(item.medicine);
                    if (!medicine) return null;

                    const stockStatus =
                      item.quantity_in_stock === 0
                        ? 'Out of Stock'
                        : item.quantity_in_stock <= item.minimum_stock_level
                        ? 'Low Stock'
                        : 'In Stock';
                    const stockColor =
                      item.quantity_in_stock === 0
                        ? 'danger'
                        : item.quantity_in_stock <= item.minimum_stock_level
                        ? 'warning'
                        : 'success';

                    return (
                      <tr key={item.id} className="inventory-row">
                        {/* Column 1: Medicine Image */}
                        <td className="col-image">
                          <div className="medicine-image-container">
                            <div className="medicine-image-placeholder">💊</div>
                            <div className="medicine-info-mini">
                              <div className="medicine-code">{medicine.registration_number}</div>
                              <div className={`stock-status status-${stockColor}`}>
                                {stockStatus}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Column 2: Unit Pricing */}
                        <td className="col-pricing">
                          <div className="pricing-container">
                            <div className="pricing-header">
                              <div className="price-label">Selling Price</div>
                              <div className="selling-price">
                                ₱{item.selling_price.toFixed(2)}
                              </div>
                            </div>
                            <div className="pricing-details">
                              <div className="cost-price">
                                <span>Cost:</span>
                                <span>₱{item.cost_price.toFixed(2)}</span>
                              </div>
                              {item.discount_percent > 0 && (
                                <div className="discount">
                                  <span>Discount:</span>
                                  <span className="discount-value">{item.discount_percent}%</span>
                                </div>
                              )}
                            </div>
                            <div className="final-price">
                              <span>Final:</span>
                              <span>₱{item.final_price.toFixed(2)}</span>
                            </div>
                            <div className="quantity-stock">
                              <span className="stock-quantity">{item.quantity_in_stock} units</span>
                              <span className="min-stock">Min: {item.minimum_stock_level}</span>
                            </div>
                          </div>
                        </td>

                        {/* Column 3: Comprehensive Description */}
                        <td className="col-description">
                          <div className="description-container">
                            <div className="medicine-name">{medicine.name}</div>
                            <div className="medicine-strength">{medicine.strength}</div>
                            <div className="medicine-composition">
                              <strong>Active Ingredients:</strong>
                              <p>{medicine.composition}</p>
                            </div>
                            <div className="medicine-indication">
                              <strong>Indication:</strong>
                              <p>{medicine.indication.substring(0, 100)}...</p>
                            </div>
                            <div className="batch-expiry">
                              <span className="batch">Batch: {item.batch_number || 'N/A'}</span>
                              <span className="expiry">
                                Expiry: {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : 'N/A'}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Column 4: Brand & Options */}
                        <td className="col-brand">
                          <div className="brand-container">
                            <div className="brand-name">{medicine.brand}</div>
                            <div className="brand-category">
                              <span className="category-badge">{medicine.category?.name}</span>
                            </div>
                            <div className="brand-options">
                              <div className="option">
                                <span className="option-label">Packaging:</span>
                                <span className="option-value">{medicine.packaging}</span>
                              </div>
                              <div className="option">
                                <span className="option-label">Generic:</span>
                                <span className="option-value">{medicine.generic_name || 'N/A'}</span>
                              </div>
                              <div className="option">
                                <span className="option-label">License:</span>
                                <span className="option-value">{medicine.manufacture_license}</span>
                              </div>
                            </div>
                            <div className="action-buttons">
                              {editingQuantity === item.id ? (
                                <div className="edit-quantity">
                                  <input
                                    type="number"
                                    value={editingQuantity === item.id ? item.quantity_in_stock : ''}
                                    onChange={(e) => {
                                      const newVal = e.target.value;
                                      setInventory(inventory.map(inv => inv.id === item.id ? {...inv, quantity_in_stock: parseInt(newVal)} : inv));
                                    }}
                                    className="qty-input"
                                  />
                                  <button 
                                    className="btn-save"
                                    onClick={() => handleUpdateStock(item.id, item.quantity_in_stock)}
                                  >
                                    ✓
                                  </button>
                                  <button 
                                    className="btn-cancel"
                                    onClick={() => setEditingQuantity(null)}
                                  >
                                    ✕
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button 
                                    className="btn-edit"
                                    onClick={() => setEditingQuantity(item.id)}
                                  >
                                    Edit Stock
                                  </button>
                                  <button 
                                    className="btn-delete"
                                    onClick={() => handleDeleteInventory(item.id)}
                                  >
                                    🗑️ Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-inventory">
              <p>No inventory items found</p>
              {searchQuery || filterBrand ? (
                <p className="no-inventory-hint">Try adjusting your search or filter</p>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Add Medicine Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Medicine to Inventory</h3>
              <button 
                className="modal-close"
                onClick={() => setShowAddModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddMedicine} className="add-inventory-form">
              <div className="form-group">
                <label>Select Medicine *</label>
                <select
                  name="medicine"
                  value={addFormData.medicine}
                  onChange={handleAddFormChange}
                  className="form-select"
                  required
                >
                  <option value="">Choose a medicine...</option>
                  {medicines.map(med => (
                    <option key={med.id} value={med.id}>
                      {med.brand} - {med.name} ({med.strength})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Select Supplier *</label>
                <select
                  name="supplier"
                  value={addFormData.supplier}
                  onChange={handleAddFormChange}
                  className="form-select"
                  required
                >
                  <option value="">Choose a supplier...</option>
                  {suppliers.map(supp => (
                    <option key={supp.id} value={supp.id}>
                      {supp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Cost Price *</label>
                  <input
                    type="number"
                    name="cost_price"
                    step="0.01"
                    value={addFormData.cost_price}
                    onChange={handleAddFormChange}
                    placeholder="50.00"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Selling Price *</label>
                  <input
                    type="number"
                    name="selling_price"
                    step="0.01"
                    value={addFormData.selling_price}
                    onChange={handleAddFormChange}
                    placeholder="100.00"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Quantity in Stock *</label>
                  <input
                    type="number"
                    name="quantity_in_stock"
                    value={addFormData.quantity_in_stock}
                    onChange={handleAddFormChange}
                    placeholder="50"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Minimum Stock Level</label>
                  <input
                    type="number"
                    name="minimum_stock_level"
                    value={addFormData.minimum_stock_level}
                    onChange={handleAddFormChange}
                    placeholder="10"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Reorder Quantity</label>
                  <input
                    type="number"
                    name="reorder_quantity"
                    value={addFormData.reorder_quantity}
                    onChange={handleAddFormChange}
                    placeholder="30"
                  />
                </div>

                <div className="form-group">
                  <label>Batch Number</label>
                  <input
                    type="text"
                    name="batch_number"
                    value={addFormData.batch_number}
                    onChange={handleAddFormChange}
                    placeholder="BATCH001"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-submit"
                >
                  Add to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacyDashboard;
