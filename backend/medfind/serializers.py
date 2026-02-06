from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import UserProfile, Pharmacy, Medicine, MedicineCategory, Inventory, Supplier
import re


def validate_philippines_phone(value):
    """Validate Philippines phone number (11 digits)"""
    if not value:
        return
    
    # Remove any non-digit characters
    phone_digits = re.sub(r'\D', '', value)
    
    # Check if it's exactly 11 digits
    if len(phone_digits) != 11:
        raise serializers.ValidationError(
            "Philippines phone number must be exactly 11 digits (e.g., 09123456789)"
        )
    
    # Check if it starts with 09 (valid Philippines mobile prefix)
    if not phone_digits.startswith('09'):
        raise serializers.ValidationError(
            "Philippines phone number must start with 09 (e.g., 09123456789)"
        )


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['id']


class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = UserProfile
        fields = [
            'id', 'user', 'user_type', 'phone_number', 'address', 
            'city', 'state', 'postal_code', 'country', 'profile_picture',
            'pharmacy_name', 'license_number', 'registration_number',
            'latitude', 'longitude', 'is_verified', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'is_verified', 'created_at', 'updated_at']


class SignUpSerializer(serializers.Serializer):
    """Serializer for user signup"""
    email = serializers.EmailField()
    username = serializers.CharField(max_length=150)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    user_type = serializers.ChoiceField(choices=['customer', 'pharmacy'])
    
    # Pharmacy-specific fields
    pharmacy_name = serializers.CharField(max_length=255, required=False, allow_blank=True)
    license_number = serializers.CharField(max_length=100, required=False, allow_blank=True)
    phone_number = serializers.CharField(max_length=11, required=False, allow_blank=True, validators=[validate_philippines_phone])
    address = serializers.CharField(required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)
    state = serializers.CharField(max_length=100, required=False, allow_blank=True)
    postal_code = serializers.CharField(max_length=20, required=False, allow_blank=True)

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError(
                {"password": "Password fields didn't match."}
            )
        
        # Validate pharmacy-specific fields
        if data['user_type'] == 'pharmacy':
            if not data.get('pharmacy_name'):
                raise serializers.ValidationError(
                    {"pharmacy_name": "Pharmacy name is required for pharmacy users"}
                )
            if not data.get('license_number'):
                raise serializers.ValidationError(
                    {"license_number": "License number is required for pharmacy users"}
                )
            if not data.get('phone_number'):
                raise serializers.ValidationError(
                    {"phone_number": "Phone number is required for pharmacy users"}
                )
        
        return data

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered")
        return value

    def create(self, validated_data):
        # Extract password confirmation (not needed for user creation)
        validated_data.pop('password_confirm')
        user_type = validated_data.pop('user_type')
        
        # Extract pharmacy-specific fields
        pharmacy_name = validated_data.pop('pharmacy_name', '')
        license_number = validated_data.pop('license_number', '')
        phone_number = validated_data.pop('phone_number', '')
        address = validated_data.pop('address', '')
        city = validated_data.pop('city', '')
        state = validated_data.pop('state', '')
        postal_code = validated_data.pop('postal_code', '')
        
        # Create user
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        
        # Create user profile
        profile = UserProfile.objects.create(
            user=user,
            user_type=user_type,
            phone_number=phone_number,
            address=address,
            city=city,
            state=state,
            postal_code=postal_code,
            pharmacy_name=pharmacy_name,
            license_number=license_number if license_number else None
        )
        
        # Create pharmacy record if user type is pharmacy
        if user_type == 'pharmacy':
            Pharmacy.objects.create(
                user_profile=profile,
                name=pharmacy_name,
                address=address,
                city=city,
                state=state,
                postal_code=postal_code,
                contact_phone=phone_number,
                license_number=license_number
            )
        
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for changing password"""
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(write_only=True)

    def validate(self, data):
        if data['new_password'] != data['new_password_confirm']:
            raise serializers.ValidationError(
                {"new_password": "Password fields didn't match."}
            )
        return data


class PharmacySerializer(serializers.ModelSerializer):
    user_profile = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = Pharmacy
        fields = [
            'id', 'user_profile', 'name', 'address', 'city', 'state',
            'postal_code', 'country', 'latitude', 'longitude', 'contact_phone',
            'license_number', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class MedicineCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicineCategory
        fields = ['id', 'name', 'description', 'icon', 'created_at']
        read_only_fields = ['id', 'created_at']


class MedicineSerializer(serializers.ModelSerializer):
    category = MedicineCategorySerializer(read_only=True)
    
    class Meta:
        model = Medicine
        fields = [
            'id', 'name', 'brand', 'generic_name', 'category', 'description',
            'composition', 'strength', 'packaging', 'indication',
            'contraindication', 'side_effects', 'dosage',
            'manufacture_license', 'registration_number', 'expiry_date',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = [
            'id', 'name', 'contact_email', 'contact_phone', 'address',
            'city', 'state', 'postal_code', 'country', 'license_number',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class InventorySerializer(serializers.ModelSerializer):
    medicine = MedicineSerializer(read_only=True)
    pharmacy = PharmacySerializer(read_only=True)
    supplier = SupplierSerializer(read_only=True)
    
    class Meta:
        model = Inventory
        fields = [
            'id', 'medicine', 'supplier', 'pharmacy', 'cost_price',
            'selling_price', 'discount_percent', 'final_price',
            'quantity_in_stock', 'minimum_stock_level', 'reorder_quantity',
            'is_available', 'last_restocked', 'expiry_date', 'batch_number',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'final_price', 'created_at', 'updated_at']
