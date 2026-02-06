#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from medfind.models import Pharmacy

# Pharmacies to create in Sorsogon locations
sorsogon_pharmacies = [
    {
        'name': 'Bulan Medical Pharmacy',
        'address': '123 Main Street, Bulan',
        'city': 'Bulan',
        'state': 'Sorsogon',
        'postal_code': '4713',
        'country': 'Philippines',
        'latitude': 12.7923,
        'longitude': 123.7627,
        'contact_phone': '09123456001',
        'license_number': 'PHA_BULAN_001',
        'is_active': True,
    },
    {
        'name': 'Matnog Health Center Pharmacy',
        'address': '456 National Road, Matnog',
        'city': 'Matnog',
        'state': 'Sorsogon',
        'postal_code': '4718',
        'country': 'Philippines',
        'latitude': 12.7333,
        'longitude': 124.0667,
        'contact_phone': '09123456002',
        'license_number': 'PHA_MATNOG_001',
        'is_active': True,
    },
    {
        'name': 'Sta. Magdalena Drugstore',
        'address': '789 Provincial Road, Sta. Magdalena',
        'city': 'Sta. Magdalena',
        'state': 'Sorsogon',
        'postal_code': '4706',
        'country': 'Philippines',
        'latitude': 12.8667,
        'longitude': 124.0667,
        'contact_phone': '09123456003',
        'license_number': 'PHA_STAMAGDALENA_001',
        'is_active': True,
    },
    {
        'name': 'Irosin Care Pharmacy',
        'address': '321 Health Avenue, Irosin',
        'city': 'Irosin',
        'state': 'Sorsogon',
        'postal_code': '4708',
        'country': 'Philippines',
        'latitude': 12.6667,
        'longitude': 124.0667,
        'contact_phone': '09123456004',
        'license_number': 'PHA_IROSIN_001',
        'is_active': True,
    },
    {
        'name': 'Casiguran Wellness Pharmacy',
        'address': '654 Wellness Street, Casiguran',
        'city': 'Casiguran',
        'state': 'Sorsogon',
        'postal_code': '4701',
        'country': 'Philippines',
        'latitude': 12.9667,
        'longitude': 124.0167,
        'contact_phone': '09123456005',
        'license_number': 'PHA_CASIGURAN_001',
        'is_active': True,
    },
]

# Create pharmacies
for pharmacy_data in sorsogon_pharmacies:
    pharmacy, created = Pharmacy.objects.get_or_create(
        city=pharmacy_data['city'],
        name=pharmacy_data['name'],
        defaults={
            'address': pharmacy_data['address'],
            'state': pharmacy_data['state'],
            'postal_code': pharmacy_data['postal_code'],
            'country': pharmacy_data['country'],
            'latitude': pharmacy_data['latitude'],
            'longitude': pharmacy_data['longitude'],
            'contact_phone': pharmacy_data['contact_phone'],
            'license_number': pharmacy_data['license_number'],
            'is_active': pharmacy_data['is_active'],
        }
    )
    if created:
        print(f"✓ Created pharmacy: {pharmacy_data['name']} in {pharmacy_data['city']}")
    else:
        print(f"→ Pharmacy already exists: {pharmacy_data['name']}")

print("\n✅ Sorsogon pharmacies setup complete!")
