# MedFinder - Quick Start Guide

## Project Overview

MedFinder is a medical product search and pharmacy management platform with:
- **Customer System**: Search medicines, find nearby pharmacies, compare prices
- **Pharmacy System**: Manage inventory, set prices, update availability
- **Backend**: Django REST API with PostgreSQL
- **Frontend**: React with Vite

## Prerequisites

- Python 3.13+
- Node.js 18+
- PostgreSQL 12+
- pip and npm

## Quick Setup

### 1. Backend Setup (Django)

```bash
# Navigate to backend folder
cd backend

# Install Python dependencies
pipenv install

# Create .env file with database credentials
cat > .env << EOF
DB_NAME=medfinder
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
EOF

# Create migrations
python manage.py makemigrations

# Apply migrations to PostgreSQL
python manage.py migrate

# Create superuser for admin panel
python manage.py createsuperuser
# Follow prompts to create admin account

# Run development server
python manage.py runserver
# Server will run on http://localhost:8000
```

### 2. Frontend Setup (React)

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend will typically run on http://localhost:5173
```

### 3. Access the Application

**Landing Page**: http://localhost:5173
- Customer Login: http://localhost:5173/customer/login
- Customer Sign Up: http://localhost:5173/customer/signup
- Pharmacy Login: http://localhost:5173/pharmacy/login
- Pharmacy Register: http://localhost:5173/pharmacy/register

**API Documentation**: http://localhost:8000/api/
**Django Admin**: http://localhost:8000/admin/

## Database Setup

### Create PostgreSQL Database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE medfinder;

# Create user
CREATE USER medfinder_user WITH PASSWORD 'secure_password';

# Grant privileges
ALTER ROLE medfinder_user SET client_encoding TO 'utf8';
ALTER ROLE medfinder_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE medfinder_user SET default_transaction_deferrable TO on;
ALTER ROLE medfinder_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE medfinder TO medfinder_user;

# Exit psql
\q
```

Update your `.env` file with these credentials.

## Load Sample Data

### Via Django Admin:

1. Go to http://localhost:8000/admin/
2. Login with your superuser account
3. Add:
   - Medicine Categories (e.g., Antibiotics, Pain Relief, Cold & Cough)
   - Medicines (e.g., Aspirin, Crocin, Amoxicillin)
   - Suppliers (e.g., pharmaceutical companies)
   - Pharmacies (existing pharmacies or create test data)
   - Inventory (link medicines to pharmacies with prices)

### Via Django Shell:

```bash
python manage.py shell

# Example: Create a category
from medfind.models import MedicineCategory
cat = MedicineCategory.objects.create(name="Antibiotics", description="Antibiotic medications")

# Example: Create a medicine
from medfind.models import Medicine
medicine = Medicine.objects.create(
    name="Amoxicillin",
    brand="cipla",
    category=cat,
    generic_name="Amoxicillin",
    description="Antibiotic for bacterial infections",
    composition="Amoxicillin 500mg",
    strength="500mg",
    packaging="10 tablets",
    indication="Bacterial infections",
    manufacture_license="MFG123",
    registration_number="REG123"
)

exit()
```

## File Structure

### Backend
```
backend/
├── manage.py
├── Pipfile (Contains: Django, DRF, psycopg2, django-cors-headers)
├── .env (Database credentials - create this)
├── backend/
│   ├── settings.py (Configured with PostgreSQL, CORS, REST_FRAMEWORK)
│   ├── urls.py (API routes configured)
│   └── wsgi.py
└── medfind/
    ├── models.py (UserProfile, Medicine, Pharmacy, Inventory, etc.)
    ├── views.py (API ViewSets for authentication and search)
    ├── serializers.py (DRF serializers)
    ├── urls.py (API endpoint routing)
    ├── admin.py (Register models for admin panel)
    └── migrations/
```

### Frontend
```
frontend/
├── package.json (Contains: React, React Router DOM)
├── src/
│   ├── App.jsx (Main routing and landing page)
│   ├── main.jsx (Entry point)
│   ├── components/
│   │   ├── CapsuleLogo.jsx (SVG logo component)
│   │   └── auth/
│   │       ├── CustomerAuth.jsx (Customer login/signup)
│   │       └── PharmacyAuth.jsx (Pharmacy login/register)
│   ├── config/
│   │   └── api.js (API service functions)
│   ├── styles/
│   │   └── auth.css (Blue and white theme styling)
│   └── index.css
└── vite.config.js
```

## API Endpoints Reference

### Authentication
```
POST   /api/auth/signup/           - Register new user
POST   /api/auth/login/            - Login user
POST   /api/auth/logout/           - Logout user
GET    /api/auth/profile/          - Get user profile
PUT    /api/auth/update_profile/   - Update profile
POST   /api/auth/change_password/  - Change password
```

### Medicines
```
GET    /api/medicines/             - List all medicines
GET    /api/medicines/{id}/        - Get medicine details
GET    /api/medicines/search/      - Search medicines (q, category_id, brand)
GET    /api/medicines/by_category/ - Medicines by category
```

### Pharmacies
```
GET    /api/pharmacies/            - List all pharmacies
GET    /api/pharmacies/{id}/       - Get pharmacy details
GET    /api/pharmacies/nearby/     - Find nearby pharmacies (latitude, longitude, radius)
```

### Categories
```
GET    /api/categories/            - List all categories
GET    /api/categories/{id}/       - Get category details
```

### Inventory
```
GET    /api/inventory/                      - List all inventory
GET    /api/inventory/available_at_pharmacy/ - Available medicines at pharmacy
```

## Testing the API

### Using cURL:

```bash
# Sign up a customer
curl -X POST http://localhost:8000/api/auth/signup/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "username": "customer123",
    "first_name": "John",
    "last_name": "Doe",
    "password": "SecurePass123",
    "password_confirm": "SecurePass123",
    "user_type": "customer"
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "password": "SecurePass123"
  }'

# Search medicines
curl "http://localhost:8000/api/medicines/search/?q=aspirin"

# Find nearby pharmacies
curl "http://localhost:8000/api/pharmacies/nearby/?latitude=19.0760&longitude=72.8777&radius=5"
```

### Using Postman:

1. Import API endpoints
2. Set base URL: `http://localhost:8000/api`
3. Test each endpoint with sample data

## Color Theme

The entire UI uses a professional blue and white theme:
- **Primary Blue**: #3B82F6
- **Dark Blue**: #1E40AF
- **Light Blue**: #EFF6FF
- **White**: #FFFFFF

## Troubleshooting

### PostgreSQL Connection Error
```bash
# Check if PostgreSQL is running
psql -l

# If not installed, install PostgreSQL first
# Ubuntu/Debian: sudo apt-get install postgresql
# macOS: brew install postgresql
# Windows: Download installer from postgresql.org
```

### CORS Error in Frontend
- Ensure backend is running on http://localhost:8000
- Check CORS_ALLOWED_ORIGINS in settings.py
- Edit if needed and restart Django

### Port Already in Use
```bash
# If port 8000 is in use (Django)
python manage.py runserver 8001

# If port 5173 is in use (React)
npm run dev -- --port 5174
```

### Migration Errors
```bash
# Reset migrations (development only!)
python manage.py migrate medfind zero
python manage.py makemigrations
python manage.py migrate
```

## Next Features to Implement

1. **Customer Dashboard**
   - Medicine search interface
   - Pharmacy finder with map integration
   - Medicine comparison page
   - Order history

2. **Pharmacy Dashboard**
   - Inventory management interface
   - Sales analytics
   - Medicine stock alerts
   - Order management

3. **Search Optimization**
   - PostgreSQL Full-Text Search implementation
   - Advanced filters
   - Search suggestions/autocomplete

4. **Additional Features**
   - Payment integration
   - Medicine reviews and ratings
   - Prescription uploads
   - Email notifications
   - SMS alerts

## Performance Tips

- Enable pagination (default: 20 items per page)
- Use search filters to reduce query results
- Cache frequently accessed data
- Optimize database indexes
- Use CDN for static assets in production

## Deployment Checklist

- [ ] Set DEBUG = False in settings.py
- [ ] Update ALLOWED_HOSTS
- [ ] Use environment variables for secrets
- [ ] Set up SSL/HTTPS
- [ ] Configure static files serving
- [ ] Set up database backups
- [ ] Enable security headers
- [ ] Monitor application logs

## Support

For issues, check:
1. Django logs: `python manage.py runserver` output
2. React console: Browser Developer Tools (F12)
3. Database: Check PostgreSQL logs
4. API responses: Use Postman to test endpoints

## References

- Django Documentation: https://docs.djangoproject.com/
- Django REST Framework: https://www.django-rest-framework.org/
- React Documentation: https://react.dev
- PostgreSQL Full-Text Search: https://www.postgresql.org/docs/current/textsearch.html
- React Router: https://reactrouter.com/
