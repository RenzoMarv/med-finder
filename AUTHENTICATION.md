# MedFinder Authentication System

A comprehensive authentication system for the MedFinder project with separate login/signup flows for customers and pharmacy users.

## Current Implementations

### ✅ Backend (Django)

#### Models Created:
- **UserProfile** - Extended user profile for both customer and pharmacy users
- **Medicine** - Complete medicine/product catalog with full-text search field
- **Pharmacy** - Pharmacy/retailer location management
- **Supplier** - Supplier/manufacturer information management
- **Inventory** - Medicine inventory tied to pharmacies with pricing and availability
- **MedicineCategory** - Medicine categorization

#### API Endpoints:

**Authentication (User Management)**
- `POST /api/auth/signup/` - Register new customer or pharmacy user
- `POST /api/auth/login/` - Login with email and password
- `POST /api/auth/logout/` - Logout current user
- `GET /api/auth/profile/` - Get current user profile (authenticated)
- `PUT /api/auth/update_profile/` - Update user profile (authenticated)
- `POST /api/auth/change_password/` - Change password (authenticated)

**Medicines Search**
- `GET /api/medicines/` - Get all medicines with pagination
- `GET /api/medicines/{id}/` - Get specific medicine details
- `GET /api/medicines/search/` - Search medicines by name, brand, or category
- `GET /api/medicines/by_category/` - Get medicines by category

**Pharmacies**
- `GET /api/pharmacies/` - Get all pharmacies
- `GET /api/pharmacies/{id}/` - Get specific pharmacy details
- `GET /api/pharmacies/nearby/` - Find nearby pharmacies by latitude/longitude

**Inventory & Availability**
- `GET /api/inventory/` - Get all inventory
- `GET /api/inventory/available_at_pharmacy/` - Get available medicines at a pharmacy

**Categories**
- `GET /api/categories/` - Get all medicine categories

#### Features:
- Email + password authentication
- Session-based authentication
- User type differentiation (customer vs pharmacy)
- Password validation and change functionality
- CORS enabled for React frontend
- Full-Text Search support in PostgreSQL
- Pagination and filtering support

### ✅ Frontend (React)

#### Components Created:

**1. CapsuleLogo** (`src/components/CapsuleLogo.jsx`)
- SVG capsule logo component
- Blue and white color scheme
- Configurable size

**2. CustomerAuth** (`src/components/auth/CustomerAuth.jsx`)
- Login and signup tabs
- Customer-specific form fields
- Form validation
- Real-time error messages
- Loading states

**3. PharmacyAuth** (`src/components/auth/PharmacyAuth.jsx`)
- Login and signup tabs
- Pharmacy-specific fields (pharmacy name, license number)
- Contact person information section
- Comprehensive form validation
- Real-time error messages
- Loading states

**4. LandingPage** (`src/App.jsx`)
- Navigation bar with all login/signup links
- Hero section with call-to-action buttons
- Features showcase
- Responsive design

#### Styling:
- **auth.css** (`src/styles/auth.css`)
  - Complete blue and white theme
  - Responsive design (mobile, tablet, desktop)
  - Form validation styles
  - Message box styles (error, success, info)
  - Loading animation
  - Smooth transitions and hover effects

#### API Service (`src/config/api.js`)
- Centralized API configuration
- Helper functions for API calls
- Services for:
  - Authentication (signup, login, logout, profile management)
  - Medicine search
  - Category management
  - Pharmacy location services
  - Inventory queries

## Database Models

### UserProfile
```
- user (OneToOneField to User)
- user_type (customer or pharmacy)
- phone_number
- address, city, state, postal_code
- pharmacy_name (for pharmacy users)
- license_number (for pharmacy users)
- profile_picture (ImageField)
- is_verified, is_active
```

### Medicine
```
- name, brand, generic_name
- category (ForeignKey to Category)
- description, composition, strength, packaging
- indication, contraindication, side_effects, dosage
- manufacture_license, registration_number, expiry_date
- search_vector (for PostgreSQL FTS)
```

### Inventory
```
- medicine (ForeignKey)
- supplier (ForeignKey)
- pharmacy (ForeignKey)
- cost_price, selling_price, discount_percent
- quantity_in_stock, minimum_stock_level, reorder_quantity
- is_available, last_restocked, expiry_date
- batch_number
```

## Setup Instructions

### Backend Setup

1. **Install dependencies:**
```bash
cd backend
pipenv install
```

2. **Create migrations:**
```bash
python manage.py makemigrations
```

3. **Apply migrations:**
```bash
python manage.py migrate
```

4. **Create superuser (for admin):**
```bash
python manage.py createsuperuser
```

5. **Run development server:**
```bash
python manage.py runserver
```

### Frontend Setup

1. **Install dependencies:**
```bash
cd frontend
npm install
```

2. **Run development server:**
```bash
npm run dev
```

## API Usage Examples

### Sign Up (Customer)
```javascript
POST /api/auth/signup/
{
  "email": "customer@example.com",
  "username": "customer123",
  "first_name": "John",
  "last_name": "Doe",
  "password": "securepassword123",
  "password_confirm": "securepassword123",
  "user_type": "customer",
  "phone_number": "+91 9876543210",
  "city": "Mumbai"
}
```

### Sign Up (Pharmacy)
```javascript
POST /api/auth/signup/
{
  "email": "pharmacy@example.com",
  "username": "pharmacy123",
  "first_name": "Jane",
  "last_name": "Manager",
  "password": "securepassword123",
  "password_confirm": "securepassword123",
  "user_type": "pharmacy",
  "pharmacy_name": "HealthCare Pharmacy",
  "license_number": "MH-12345",
  "phone_number": "+91 9876543210",
  "address": "123 Main Street",
  "city": "Mumbai",
  "state": "Maharashtra"
}
```

### Login
```javascript
POST /api/auth/login/
{
  "email": "customer@example.com",
  "password": "securepassword123"
}
```

### Search Medicines
```javascript
GET /api/medicines/search/?q=aspirin
GET /api/medicines/search/?q=crocin&category_id=1
GET /api/medicines/by_category/?category_id=1
```

### Find Nearby Pharmacies
```javascript
GET /api/pharmacies/nearby/?latitude=19.0760&longitude=72.8777&radius=5
```

## Color Scheme

- **Primary Blue**: #3B82F6
- **Dark Blue**: #1E40AF
- **Light Blue**: #EFF6FF
- **White**: #FFFFFF
- **Text Dark**: #1F2937
- **Text Light**: #6B7280
- **Error Red**: #EF4444
- **Success Green**: #10B981

## Features Implemented

✅ Dual authentication system (Customer & Pharmacy)
✅ Email + password login
✅ User registration with validation
✅ Blue and white theme
✅ Capsule logo SVG component
✅ Responsive design
✅ Real-time form validation
✅ Error and success messages
✅ Loading states
✅ CORS configuration
✅ Session authentication
✅ PostgreSQL integration
✅ Medicine search functionality
✅ Pharmacy location services
✅ Inventory management

## Next Steps

1. **Database Migrations**: Run migrations to set up PostgreSQL database
2. **Install Frontend Dependencies**: Run `npm install` in frontend folder
3. **Configure Database**: Set up PostgreSQL and update .env file with database credentials
4. **Create Admin User**: Use Django admin to manage medicines and pharmacies
5. **Load Sample Data**: Add medicine categories, medicines, and pharmacy data
6. **Test API**: Use Postman or similar tool to test all endpoints
7. **Build Dashboard**: Create customer search dashboard and pharmacy management dashboard
8. **Add Payment Integration**: Integrate payment gateway for purchases
9. **Implement Full-Text Search**: Optimize PostgreSQL FTS queries
10. **Deploy**: Deploy to production servers

## Environment Variables

Create a `.env` file in the backend folder with:
```
DB_NAME=medfinder
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

## File Structure

```
med-finder/
├── backend/
│   ├── backend/
│   │   ├── settings.py (✅ Updated with CORS, REST_FRAMEWORK)
│   │   ├── urls.py (✅ Updated with API routes)
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── medfind/
│   │   ├── models.py (✅ Complete models)
│   │   ├── views.py (✅ API viewsets)
│   │   ├── serializers.py (✅ Complete serializers)
│   │   ├── urls.py (✅ Created)
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── migrations/
│   │   └── tests.py
│   ├── manage.py
│   └── Pipfile (✅ Updated)
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── CapsuleLogo.jsx (✅ Created)
    │   │   └── auth/
    │   │       ├── CustomerAuth.jsx (✅ Created)
    │   │       └── PharmacyAuth.jsx (✅ Created)
    │   ├── config/
    │   │   └── api.js (✅ Created)
    │   ├── styles/
    │   │   └── auth.css (✅ Created)
    │   ├── App.jsx (✅ Updated)
    │   ├── main.jsx
    │   └── index.css
    ├── package.json (✅ Updated)
    └── vite.config.js
```

## Authentication Flow

### Customer Flow:
1. User clicks "Sign Up" or "Login" on landing page
2. Directed to Customer Auth page
3. Enters email, password, and basic info
4. Backend validates and creates UserProfile with type='customer'
5. Session is created upon successful login
6. Redirected to customer dashboard/search page

### Pharmacy Flow:
1. Pharmacy clicks "Register" on landing page
2. Directed to Pharmacy Auth page
3. Enters pharmacy details, contact person info, and credentials
4. Backend validates and creates UserProfile with type='pharmacy'
5. Pharmacy record is automatically created
6. Session is created upon successful login
7. Redirected to pharmacy dashboard/inventory management

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check .env file credentials
- Run `python manage.py migrate`

### CORS Error
- Check CORS_ALLOWED_ORIGINS in settings.py
- Ensure frontend URL is whitelisted

### API Endpoint Not Found
- Check medfind/urls.py router configuration
- Verify endpoints in backend/urls.py

## Support

For issues or questions, refer to the code comments and docstrings in each file.
