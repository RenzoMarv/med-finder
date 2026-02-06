// API configuration
const API_BASE_URL = 'http://localhost:8000/api';

// Function to get CSRF token from cookies
const getCsrfToken = () => {
  const name = 'csrftoken';
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === name + '=') {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
};

// Utility function for API calls
const apiCall = async (endpoint, method = 'GET', data = null) => {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Include cookies for session
  };

  // Add CSRF token for non-GET requests
  if (method !== 'GET') {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      options.headers['X-CSRFToken'] = csrfToken;
    }
  }

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || result.error || 'API call failed');
    }

    return result;
  } catch (error) {
    throw error;
  }
};

// Authentication service
export const authService = {
  /**
   * Sign up a new customer or pharmacy user
   */
  signup: async (formData) => {
    return apiCall('/auth/signup/', 'POST', formData);
  },

  /**
   * Login user with email and password
   */
  login: async (email, password) => {
    return apiCall('/auth/login/', 'POST', { email, password });
  },

  /**
   * Logout current user
   */
  logout: async () => {
    return apiCall('/auth/logout/', 'POST');
  },

  /**
   * Get current user profile
   */
  getProfile: async () => {
    return apiCall('/auth/profile/', 'GET');
  },

  /**
   * Update user profile
   */
  updateProfile: async (profileData) => {
    return apiCall('/auth/update_profile/', 'PUT', profileData);
  },

  /**
   * Change user password
   */
  changePassword: async (oldPassword, newPassword, newPasswordConfirm) => {
    return apiCall('/auth/change_password/', 'POST', {
      old_password: oldPassword,
      new_password: newPassword,
      new_password_confirm: newPasswordConfirm,
    });
  },
};

// Medicine search service
export const medicineService = {
  /**
   * Search medicines by name, brand, or category
   */
  search: async (query, categoryId = null, brand = null) => {
    let endpoint = `/medicines/search/?q=${encodeURIComponent(query)}`;
    if (categoryId) endpoint += `&category_id=${categoryId}`;
    if (brand) endpoint += `&brand=${encodeURIComponent(brand)}`;
    return apiCall(endpoint, 'GET');
  },

  /**
   * Get medicines by category
   */
  getByCategory: async (categoryId) => {
    return apiCall(`/medicines/by_category/?category_id=${categoryId}`, 'GET');
  },

  /**
   * Get all medicines
   */
  getAll: async (page = 1) => {
    return apiCall(`/medicines/?page=${page}`, 'GET');
  },

  /**
   * Get medicine by ID
   */
  getById: async (id) => {
    return apiCall(`/medicines/${id}/`, 'GET');
  },
};

// Category service
export const categoryService = {
  /**
   * Get all medicine categories
   */
  getAll: async () => {
    return apiCall('/categories/', 'GET');
  },

  /**
   * Get category by ID
   */
  getById: async (id) => {
    return apiCall(`/categories/${id}/`, 'GET');
  },
};

// Pharmacy service
export const pharmacyService = {
  /**
   * Get nearby pharmacies based on location
   */
  getNearby: async (latitude, longitude, radius = 5) => {
    return apiCall(
      `/pharmacies/nearby/?latitude=${latitude}&longitude=${longitude}&radius=${radius}`,
      'GET'
    );
  },

  /**
   * Get all pharmacies
   */
  getAll: async (page = 1) => {
    return apiCall(`/pharmacies/?page=${page}`, 'GET');
  },

  /**
   * Get pharmacy by ID
   */
  getById: async (id) => {
    return apiCall(`/pharmacies/${id}/`, 'GET');
  },
};

// Inventory service
export const inventoryService = {
  /**
   * Get available medicines at a specific pharmacy
   */
  getAvailableAtPharmacy: async (pharmacyId) => {
    return apiCall(`/inventory/available_at_pharmacy/?pharmacy_id=${pharmacyId}`, 'GET');
  },

  /**
   * Get all inventory
   */
  getAll: async (page = 1) => {
    return apiCall(`/inventory/?page=${page}`, 'GET');
  },
};

export default {
  authService,
  medicineService,
  categoryService,
  pharmacyService,
  inventoryService,
};
