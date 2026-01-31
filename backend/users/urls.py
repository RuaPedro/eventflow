from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet,
    UserProfileViewSet,
    SalonOwnerViewSet,
    SalonViewSet,
    SalonStaffMemberViewSet,
    SubscriptionPlanViewSet,
    SubscriptionViewSet,
    SubscriptionPaymentViewSet,
    SalonOwnerRegistrationView,
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'profiles', UserProfileViewSet, basename='userprofile')
router.register(r'salon-owners', SalonOwnerViewSet, basename='salonowner')
router.register(r'salons', SalonViewSet, basename='salon')
router.register(r'staff-members', SalonStaffMemberViewSet, basename='salonstaffmember')
router.register(r'subscription-plans', SubscriptionPlanViewSet, basename='subscriptionplan')
router.register(r'subscriptions', SubscriptionViewSet, basename='subscription')
router.register(r'payments', SubscriptionPaymentViewSet, basename='subscriptionpayment')

urlpatterns = [
    path('register/owner/', SalonOwnerRegistrationView.as_view(), name='register-owner'),
    path('', include(router.urls)),
]
