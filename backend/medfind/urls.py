from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'auth', views.AuthViewSet, basename='auth')
router.register(r'medicines', views.MedicineViewSet, basename='medicine')
router.register(r'categories', views.MedicineCategoryViewSet, basename='category')
router.register(r'pharmacies', views.PharmacyViewSet, basename='pharmacy')
router.register(r'inventory', views.InventoryViewSet, basename='inventory')

urlpatterns = [
    path('', include(router.urls)),
]
