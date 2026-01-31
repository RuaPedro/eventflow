from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AppointmentViewSet,
    SalonPlanViewSet,
    EventTypeViewSet,
    EventViewSet,
    EventHostViewSet,
    EventInvitationViewSet,
)

router = DefaultRouter()
router.register(r'appointments', AppointmentViewSet, basename='appointment')
router.register(r'salon-plans', SalonPlanViewSet, basename='salonplan')
router.register(r'event-types', EventTypeViewSet, basename='eventtype')
router.register(r'events', EventViewSet, basename='event')
router.register(r'event-hosts', EventHostViewSet, basename='eventhost')
router.register(r'invitations', EventInvitationViewSet, basename='eventinvitation')

urlpatterns = [
    path('', include(router.urls)),
]