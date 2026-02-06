from django.db import models
from django.contrib.auth.models import User

# PostgreSQL features (optional for development with SQLite)
try:
    from django.contrib.postgres.search import SearchVectorField
    from django.contrib.postgres.indexes import GinIndex
    HAS_POSTGRES = True
except ImportError:
    HAS_POSTGRES = False


class UserProfile(models.Model):
    """Extended profile for customer users"""
    USER_TYPE_CHOICES = [
        ('customer', 'Customer'),
        ('pharmacy', 'Pharmacy'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    user_type = models.CharField(max_length=20, choices=USER_TYPE_CHOICES, default='customer')
    phone_number = models.CharField(max_length=11, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    country = models.CharField(max_length=100, default='Philippines')
    
    # Profile picture
    profile_picture = models.ImageField(upload_to='profile_pictures/', null=True, blank=True)
    
    # Additional fields for pharmacy users
    pharmacy_name = models.CharField(max_length=255, blank=True, null=True)
    license_number = models.CharField(max_length=100, blank=True, unique=True, null=True)
    registration_number = models.CharField(max_length=100, blank=True)
    
    # Location for pharmacy
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.get_full_name()} ({self.user_type})"


class Supplier(models.Model):
    """Store supplier/manufacturer information"""
    name = models.CharField(max_length=255, unique=True)
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=11)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    country = models.CharField(max_length=100, default='Philippines')
    license_number = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class MedicineCategory(models.Model):
    """Medicine categories for organization"""
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, blank=True)  # Font Awesome icon name
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Medicine Categories'
        ordering = ['name']

    def __str__(self):
        return self.name


class Medicine(models.Model):
    """Core medicine/medical product model"""
    # Basic Information
    name = models.CharField(max_length=255, db_index=True)
    brand = models.CharField(max_length=255, db_index=True)
    category = models.ForeignKey(MedicineCategory, on_delete=models.PROTECT)
    generic_name = models.CharField(max_length=255, blank=True, db_index=True)
    
    # Detailed Information
    description = models.TextField()
    composition = models.TextField(help_text="Active ingredients and their amounts")
    strength = models.CharField(max_length=100, help_text="e.g., 500mg, 10ml")
    packaging = models.CharField(max_length=100, help_text="e.g., 10 tablets, 100ml bottle")
    
    # Medical Information
    indication = models.TextField(help_text="What the medicine is used for")
    contraindication = models.TextField(blank=True)
    side_effects = models.TextField(blank=True)
    dosage = models.TextField(blank=True)
    
    # Registration & Compliance
    manufacture_license = models.CharField(max_length=100)
    registration_number = models.CharField(max_length=100, unique=True)
    expiry_date = models.DateField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['brand', 'name']
        verbose_name_plural = 'Medicines'

    def __str__(self):
        return f"{self.brand} - {self.name} ({self.strength})"


class Pharmacy(models.Model):
    """Pharmacy/retailer locations"""
    user_profile = models.OneToOneField(UserProfile, on_delete=models.CASCADE, null=True, blank=True)
    
    name = models.CharField(max_length=255)
    address = models.TextField()
    city = models.CharField(max_length=100, db_index=True)
    state = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    
    # Location coordinates for "nearby pharmacies" feature
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    
    contact_phone = models.CharField(max_length=11)
    license_number = models.CharField(max_length=100, unique=True)
    country = models.CharField(max_length=100, default='Philippines')
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['city', 'name']
        verbose_name_plural = 'Pharmacies'

    def __str__(self):
        return f"{self.name} - {self.city}"


class Inventory(models.Model):
    """Inventory management - linking medicines to pharmacies with pricing and quantity"""
    medicine = models.ForeignKey(Medicine, on_delete=models.CASCADE, related_name='inventory')
    supplier = models.ForeignKey(Supplier, on_delete=models.CASCADE, related_name='inventory')
    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.CASCADE, related_name='inventory')
    
    # Pricing Information
    cost_price = models.DecimalField(max_digits=10, decimal_places=2, help_text="Cost price per unit")
    selling_price = models.DecimalField(max_digits=10, decimal_places=2, help_text="Selling price per unit")
    discount_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0, blank=True)
    
    # Quantity Information
    quantity_in_stock = models.PositiveIntegerField(default=0)
    minimum_stock_level = models.PositiveIntegerField(default=10)
    reorder_quantity = models.PositiveIntegerField(default=20)
    
    # Availability & Status
    is_available = models.BooleanField(default=True, db_index=True)
    last_restocked = models.DateTimeField(null=True, blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    
    batch_number = models.CharField(max_length=100, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('medicine', 'supplier', 'pharmacy')
        indexes = [
            models.Index(fields=['medicine', 'is_available']),
            models.Index(fields=['pharmacy', 'is_available']),
        ]
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.medicine.brand} - {self.pharmacy.name} ({self.quantity_in_stock} in stock)"

    @property
    def final_price(self):
        """Calculate final price after discount"""
        discount = (self.selling_price * self.discount_percent) / 100
        return self.selling_price - discount
