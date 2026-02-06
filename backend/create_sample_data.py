#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from medfind.models import Medicine, MedicineCategory, Supplier, Pharmacy, Inventory, UserProfile
from django.contrib.auth.models import User

# Create categories
categories = []
category_names = ['Antibiotics', 'Pain Relief', 'Cold & Cough', 'Vitamins & Supplements', 'Digestive Health']

for name in category_names:
    cat, created = MedicineCategory.objects.get_or_create(name=name)
    categories.append(cat)
    if created:
        print(f"✓ Created category: {name}")

# Create supplier
supplier, created = Supplier.objects.get_or_create(
    name='PharmaCorp Supplies',
    defaults={
        'contact_email': 'supply@pharmacorp.com',
        'contact_phone': '09999999999',
        'address': '456 Supplier Ave',
        'city': 'Quezon City',
        'state': 'NCR',
        'postal_code': '1100',
        'country': 'Philippines',
        'license_number': 'SUP001'
    }
)
if created:
    print(f"✓ Created supplier: PharmaCorp Supplies")

# Get or create pharmacy from the user
try:
    user = User.objects.get(username='pharmacy_admin')
    profile = UserProfile.objects.get(user=user)
    
    pharmacy, created = Pharmacy.objects.get_or_create(
        user_profile=profile,
        defaults={
            'name': 'MedFinder Pharmacy',
            'address': '123 Pharmacy Street',
            'city': 'Manila',
            'state': 'NCR',
            'postal_code': '1000',
            'latitude': 14.5995,
            'longitude': 120.9842,
            'contact_phone': '09123456789',
            'license_number': 'PHA2024001',
            'country': 'Philippines',
            'is_active': True
        }
    )
    if created:
        print(f"✓ Created pharmacy: MedFinder Pharmacy")
except User.DoesNotExist:
    print("✗ Pharmacy user not found. Please create it first.")
    exit(1)

# Sample medicines data
medicines_data = [
    {
        'name': 'Amoxicillin',
        'brand': 'Amoxil',
        'generic_name': 'Amoxicillin Trihydrate',
        'category': categories[0],  # Antibiotics
        'description': 'A broad-spectrum penicillin antibiotic',
        'composition': 'Amoxicillin Trihydrate 500mg',
        'strength': '500mg',
        'packaging': '10 tablets per capsule',
        'indication': 'Treatment of bacterial infections including ear, nose, and throat infections',
        'dosage': '500mg three times daily',
        'manufacture_license': 'LIC001',
        'registration_number': 'REG_AMOX_001',
    },
    {
        'name': 'Ibuprofen',
        'brand': 'Advil',
        'generic_name': 'Ibuprofen',
        'category': categories[1],  # Pain Relief
        'description': 'Anti-inflammatory medication for pain relief',
        'composition': 'Ibuprofen 200mg',
        'strength': '200mg',
        'packaging': '20 tablets',
        'indication': 'Relief of pain, fever, and inflammation',
        'dosage': '200-400mg every 4-6 hours',
        'manufacture_license': 'LIC002',
        'registration_number': 'REG_IBU_001',
    },
    {
        'name': 'Paracetamol',
        'brand': 'Tylenol',
        'generic_name': 'Paracetamol',
        'category': categories[1],  # Pain Relief
        'description': 'Analgesic and antipyretic medication',
        'composition': 'Paracetamol 500mg',
        'strength': '500mg',
        'packaging': '10 tablets',
        'indication': 'For fever and mild to moderate pain',
        'dosage': '500-1000mg every 4-6 hours',
        'manufacture_license': 'LIC003',
        'registration_number': 'REG_PARA_001',
    },
    {
        'name': 'Cetirizine',
        'brand': 'Allertec',
        'generic_name': 'Cetirizine Hydrochloride',
        'category': categories[2],  # Cold & Cough
        'description': 'Antihistamine for allergies and colds',
        'composition': 'Cetirizine Hydrochloride 10mg',
        'strength': '10mg',
        'packaging': '7 tablets',
        'indication': 'Relief of allergy symptoms and cold',
        'dosage': '10mg once daily',
        'manufacture_license': 'LIC004',
        'registration_number': 'REG_CET_001',
    },
    {
        'name': 'Vitamin C',
        'brand': 'Generic',
        'generic_name': 'Ascorbic Acid',
        'category': categories[3],  # Vitamins
        'description': 'Essential vitamin supplement',
        'composition': 'Ascorbic Acid 1000mg',
        'strength': '1000mg',
        'packaging': '30 tablets',
        'indication': 'Immune system support and antioxidant',
        'dosage': '500-1000mg daily',
        'manufacture_license': 'LIC005',
        'registration_number': 'REG_VIT_001',
    },
    {
        'name': 'Omeprazole',
        'brand': 'PriloSec',
        'generic_name': 'Omeprazole',
        'category': categories[4],  # Digestive Health
        'description': 'Proton pump inhibitor for acid reflux',
        'composition': 'Omeprazole 20mg',
        'strength': '20mg',
        'packaging': '14 capsules',
        'indication': 'Treatment of acidity and heartburn',
        'dosage': '20mg once daily',
        'manufacture_license': 'LIC006',
        'registration_number': 'REG_OME_001',
    },
    {
        'name': 'Loratadine',
        'brand': 'RiteMed',
        'generic_name': 'Loratadine',
        'category': categories[2],  # Cold & Cough
        'description': 'Non-drowsy antihistamine',
        'composition': 'Loratadine 10mg',
        'strength': '10mg',
        'packaging': '10 tablets',
        'indication': 'Allergic rhinitis and urticaria',
        'dosage': '10mg once daily',
        'manufacture_license': 'LIC007',
        'registration_number': 'REG_LOR_001',
    },
    {
        'name': 'Metformin',
        'brand': 'UNILAB',
        'generic_name': 'Metformin Hydrochloride',
        'category': categories[0],  # Main category
        'description': 'Antidiabetic medication',
        'composition': 'Metformin HCl 500mg',
        'strength': '500mg',
        'packaging': '30 tablets',
        'indication': 'Management of type 2 diabetes',
        'dosage': '500-1000mg twice daily',
        'manufacture_license': 'LIC008',
        'registration_number': 'REG_MET_001',
    },
]

# Create medicines
created_medicines = []
for med_data in medicines_data:
    med, created = Medicine.objects.get_or_create(
        registration_number=med_data['registration_number'],
        defaults=med_data
    )
    created_medicines.append(med)
    if created:
        print(f"✓ Created medicine: {med.brand} - {med.name}")

# Create inventory for each medicine
print("\nCreating inventory...")
for i, medicine in enumerate(created_medicines):
    inv, created = Inventory.objects.get_or_create(
        medicine=medicine,
        supplier=supplier,
        pharmacy=pharmacy,
        defaults={
            'cost_price': 50.00 + (i * 10),
            'selling_price': 100.00 + (i * 20),
            'discount_percent': 0,
            'quantity_in_stock': 50 + (i * 10),
            'minimum_stock_level': 10,
            'reorder_quantity': 30,
            'is_available': True,
            'batch_number': f'BATCH{i:03d}2024',
        }
    )
    if created:
        print(f"✓ Created inventory: {medicine.brand} - {inv.quantity_in_stock} units")

print("\n" + "=" * 50)
print("Sample Data Creation Complete!")
print("=" * 50)
print(f"\nYou have:")
print(f"  - {len(created_medicines)} medicines")
print(f"  - {Inventory.objects.filter(pharmacy=pharmacy).count()} inventory items")
print(f"\nLogin and go to: http://localhost:5174/pharmacy/login")
print(f"Username: pharmacy_admin")
print(f"Password: Pharmacy@123")
