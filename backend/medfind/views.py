from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.db import transaction
from django.shortcuts import render

from .models import UserProfile, Medicine, Pharmacy, Inventory, MedicineCategory
from .serializers import (
    UserSerializer, UserProfileSerializer, SignUpSerializer, LoginSerializer,
    ChangePasswordSerializer, PharmacySerializer, MedicineSerializer,
    MedicineCategorySerializer, InventorySerializer
)


class AuthViewSet(viewsets.ViewSet):
    """
    API endpoint for user authentication.
    Handles signup, login, logout, and profile management.
    """
    permission_classes = [AllowAny]

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def signup(self, request):
        """
        Register a new user (customer or pharmacy).
        """
        serializer = SignUpSerializer(data=request.data)
        if serializer.is_valid():
            try:
                with transaction.atomic():
                    user = serializer.save()
                    user_profile = UserProfile.objects.get(user=user)
                    
                    return Response({
                        'message': 'User registered successfully',
                        'user': UserSerializer(user).data,
                        'profile': UserProfileSerializer(user_profile).data
                    }, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({
                    'error': str(e)
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def login(self, request):
        """
        Login a user with email and password.
        """
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            password = serializer.validated_data['password']
            
            # Find user by email
            try:
                user_obj = User.objects.get(email=email)
                user = authenticate(request, username=user_obj.username, password=password)
                
                if user is not None:
                    login(request, user)
                    user_profile = UserProfile.objects.get(user=user)
                    
                    return Response({
                        'message': 'Login successful',
                        'user': UserSerializer(user).data,
                        'profile': UserProfileSerializer(user_profile).data
                    }, status=status.HTTP_200_OK)
                else:
                    return Response({
                        'error': 'Invalid credentials'
                    }, status=status.HTTP_401_UNAUTHORIZED)
            except User.DoesNotExist:
                return Response({
                    'error': 'User not found'
                }, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def logout(self, request):
        """
        Logout the current user.
        """
        logout(request)
        return Response({
            'message': 'Logout successful'
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def profile(self, request):
        """
        Get current user profile.
        """
        try:
            user_profile = UserProfile.objects.get(user=request.user)
            serializer = UserProfileSerializer(user_profile)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except UserProfile.DoesNotExist:
            return Response({
                'error': 'User profile not found'
            }, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['put'], permission_classes=[IsAuthenticated])
    def update_profile(self, request):
        """
        Update current user profile.
        """
        try:
            user_profile = UserProfile.objects.get(user=request.user)
            serializer = UserProfileSerializer(user_profile, data=request.data, partial=True)
            
            if serializer.is_valid():
                serializer.save()
                return Response({
                    'message': 'Profile updated successfully',
                    'profile': serializer.data
                }, status=status.HTTP_200_OK)
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except UserProfile.DoesNotExist:
            return Response({
                'error': 'User profile not found'
            }, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def change_password(self, request):
        """
        Change user password.
        """
        user = request.user
        serializer = ChangePasswordSerializer(data=request.data)
        
        if serializer.is_valid():
            old_password = serializer.validated_data['old_password']
            new_password = serializer.validated_data['new_password']
            
            if user.check_password(old_password):
                user.set_password(new_password)
                user.save()
                return Response({
                    'message': 'Password changed successfully'
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Old password is incorrect'
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MedicineViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for medicines with full-text search support.
    """
    queryset = Medicine.objects.all()
    serializer_class = MedicineSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['get'])
    def search(self, request):
        """
        Search medicines by name, brand, or category.
        Query parameters:
        - q: search query (name, brand, generic_name)
        - category_id: filter by category
        - brand: filter by brand
        """
        query = request.query_params.get('q', '').strip()
        category_id = request.query_params.get('category_id')
        brand = request.query_params.get('brand')
        
        medicines = Medicine.objects.all()
        
        if query:
            medicines = medicines.filter(
                name__icontains=query
            ) | medicines.filter(
                brand__icontains=query
            ) | medicines.filter(
                generic_name__icontains=query
            ) | medicines.filter(
                description__icontains=query
            )
        
        if category_id:
            medicines = medicines.filter(category_id=category_id)
        
        if brand:
            medicines = medicines.filter(brand__iexact=brand)
        
        serializer = self.get_serializer(medicines, many=True)
        return Response({
            'count': medicines.count(),
            'results': serializer.data
        })

    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """
        Get medicines by category.
        """
        category_id = request.query_params.get('category_id')
        
        if not category_id:
            return Response({
                'error': 'category_id parameter is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        medicines = Medicine.objects.filter(category_id=category_id)
        serializer = self.get_serializer(medicines, many=True)
        
        return Response({
            'count': medicines.count(),
            'results': serializer.data
        })


class MedicineCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for medicine categories.
    """
    queryset = MedicineCategory.objects.all()
    serializer_class = MedicineCategorySerializer
    permission_classes = [AllowAny]


class PharmacyViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for pharmacies.
    """
    queryset = Pharmacy.objects.filter(is_active=True)
    serializer_class = PharmacySerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['get'])
    def nearby(self, request):
        """
        Get nearby pharmacies based on latitude and longitude.
        Query parameters:
        - latitude: user's latitude
        - longitude: user's longitude
        - radius: search radius in kilometers (default: 5)
        """
        from django.db.models import F, FloatField
        from django.db.models.functions import ACos, Cos, Radians, Sin
        
        latitude = request.query_params.get('latitude')
        longitude = request.query_params.get('longitude')
        radius = float(request.query_params.get('radius', 5))
        
        if not latitude or not longitude:
            return Response({
                'error': 'latitude and longitude parameters are required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            latitude = float(latitude)
            longitude = float(longitude)
        except ValueError:
            return Response({
                'error': 'Invalid latitude or longitude values'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Haversine formula for distance calculation
        pharmacies = Pharmacy.objects.filter(
            is_active=True,
            latitude__isnull=False,
            longitude__isnull=False
        ).annotate(
            distance=6371 * ACos(
                Sin(Radians(latitude)) * Sin(Radians(F('latitude'))) +
                Cos(Radians(latitude)) * Cos(Radians(F('latitude'))) *
                Cos(Radians(F('longitude')) - Radians(longitude)),
                output_field=FloatField()
            )
        ).filter(distance__lte=radius).order_by('distance')
        
        serializer = self.get_serializer(pharmacies, many=True)
        return Response({
            'count': pharmacies.count(),
            'results': serializer.data
        })


class InventoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for medicine inventory and availability.
    """
    queryset = Inventory.objects.filter(is_available=True).select_related('medicine', 'pharmacy')
    permission_classes = [AllowAny]

    @action(detail=False, methods=['get'])
    def available_at_pharmacy(self, request):
        """
        Get available medicines at a specific pharmacy.
        Query parameters:
        - pharmacy_id: pharmacy ID
        """
        pharmacy_id = request.query_params.get('pharmacy_id')
        
        if not pharmacy_id:
            return Response({
                'error': 'pharmacy_id parameter is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        inventory = Inventory.objects.filter(
            pharmacy_id=pharmacy_id,
            is_available=True,
            quantity_in_stock__gt=0
        ).select_related('medicine')
        
        serializer = InventorySerializer(inventory, many=True)
        
        return Response({
            'count': inventory.count(),
            'results': serializer.data
        })
