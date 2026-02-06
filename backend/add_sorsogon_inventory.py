#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from medfind.models import Pharmacy, Medicine, Supplier, Inventory

# Get or create supplier
supplier, created = Supplier.objects.get_or_create(
    name='Sorsogon Medical Supplies',
    defaults={
        'contact_email': 'sorsogon@medicalco.com',
        'contact_phone': '09987654321',
        'address': '100 Provincial Ave, Sorsogon City',
        'city': 'Sorsogon City',
        'state': 'Sorsogon',
        'postal_code': '4700',
        'country': 'Philippines',
        'license_number': 'SUP_SORSOGON_001'
    }
)
if created:
    print(f"✓ Created supplier: Sorsogon Medical Supplies")
else:
    print(f"→ Supplier already exists: Sorsogon Medical Supplies")

# Get all available medicines
medicines = Medicine.objects.all()[:15]  # Get first 15 medicines

# Get all Sorsogon pharmacies
sorsogon_cities = ['Bulan', 'Matnog', 'Sta. Magdalena', 'Irosin', 'Casiguran']
sorsogon_pharmacies = Pharmacy.objects.filter(city__in=sorsogon_cities)

print(f"\nFound {sorsogon_pharmacies.count()} Sorsogon pharmacies")
print(f"Found {len(medicines)} medicines to add\n")

# Add inventory for each pharmacy
inventory_count = 0
for pharmacy in sorsogon_pharmacies:
    for idx, medicine in enumerate(medicines):
        # Vary quantity and pricing by pharmacy and medicine
        quantity_in_stock = 50 + (idx * 5) + (pharmacy.id * 3)
        cost_price = 50.00 + (idx * 2.5)
        selling_price = cost_price * 1.5
        
        inventory, created = Inventory.objects.get_or_create(
            medicine=medicine,
            pharmacy=pharmacy,
            batch_number=f"BATCH_SOR_{pharmacy.id}_{idx}",
            defaults={
                'quantity_in_stock': quantity_in_stock,
                'cost_price': cost_price,
                'selling_price': selling_price,
                'supplier': supplier,
                'minimum_stock_level': 10,
                'reorder_quantity': 30,
            }
        )
        if created:
            inventory_count += 1
            print(f"✓ Added {medicine.name} to {pharmacy.name} ({quantity_in_stock} units)")

print(f"\n✅ Created {inventory_count} inventory records!")
print(f"✅ All Sorsogon pharmacies now have medicines in inventory")
