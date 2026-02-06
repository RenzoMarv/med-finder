#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.contrib.auth.models import User
from medfind.models import UserProfile

# Check if user already exists
if User.objects.filter(username='pharmacy_admin').exists():
    print("✗ User 'pharmacy_admin' already exists")
else:
    try:
        # Create a pharmacy user
        user = User.objects.create_user(
            username='pharmacy_admin',
            email='pharmacy@medfinder.com',
            password='Pharmacy@123',
            first_name='Pharmacy',
            last_name='Admin'
        )

        # Create pharmacy profile
        profile = UserProfile.objects.create(
            user=user,
            user_type='pharmacy',
            phone_number='09123456789',
            address='123 Pharmacy Street',
            city='Manila',
            state='NCR',
            postal_code='1000',
            country='Philippines',
            pharmacy_name='MedFinder Pharmacy',
            license_number='PHA2024001'
        )

        print("✓ Pharmacy user created successfully!")
        print("=" * 50)
        print("Pharmacy Account Details:")
        print("=" * 50)
        print(f"  Username: pharmacy_admin")
        print(f"  Email: pharmacy@medfinder.com")
        print(f"  Password: Pharmacy@123")
        print(f"  Phone: 09123456789")
        print(f"  Pharmacy Name: MedFinder Pharmacy")
        print(f"  License Number: PHA2024001")
        print("=" * 50)
        print("\nYou can now login at: http://localhost:5174/pharmacy/login")
        
    except Exception as e:
        print(f"✗ Error creating pharmacy user: {str(e)}")
