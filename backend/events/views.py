from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.db.models import Q
from django.utils.dateparse import parse_date
from users.models import SalonOwner, Salon
from .models import (
    Appointment,
    SalonPlan,
    EventType,
    Event,
    EventHost,
    EventInvitation,
)
from .serializers import (
    AppointmentSerializer,
    AppointmentDetailSerializer,
    SalonPlanSerializer,
    EventTypeSerializer,
    EventSerializer,
    EventDetailSerializer,
    EventHostSerializer,
    EventInvitationSerializer,
)


class AppointmentViewSet(viewsets.ModelViewSet):
    """Appointment management viewset"""
    queryset = Appointment.objects.all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return AppointmentDetailSerializer
        return AppointmentSerializer
    
    def get_queryset(self):
        # Salon owners/staff see their salon appointments, admins see all
        if self.request.user.is_staff:
            queryset = Appointment.objects.all()
        else:
            try:
                salon_owner = SalonOwner.objects.get(user=self.request.user)
                queryset = Appointment.objects.filter(salon__owner=salon_owner)
            except:
                # Regular users see their own appointments
                queryset = Appointment.objects.filter(user=self.request.user)
        
        start_date = parse_date(self.request.query_params.get('start_date', ''))
        end_date = parse_date(self.request.query_params.get('end_date', ''))
        if start_date:
            queryset = queryset.filter(start_time__date__gte=start_date)
        if end_date:
            queryset = queryset.filter(start_time__date__lte=end_date)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        """Confirm appointment and create user"""
        appointment = self.get_object()
        if appointment.status == 'confirmed':
            return Response(
                {'detail': 'Appointment already confirmed'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        appointment.status = 'confirmed'
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Mark appointment as completed"""
        appointment = self.get_object()
        appointment.status = 'completed'
        appointment.chat_conducted = True
        appointment.chat_completed_at = timezone.now()
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """Reject appointment"""
        appointment = self.get_object()
        appointment.status = 'rejected'
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)


class SalonPlanViewSet(viewsets.ModelViewSet):
    """Salon plan management"""
    queryset = SalonPlan.objects.all()
    serializer_class = SalonPlanSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Salon owners see their plans, admins see all
        if self.request.user.is_staff:
            return SalonPlan.objects.all()
        
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return SalonPlan.objects.filter(salon__owner=salon_owner)
        except:
            return SalonPlan.objects.none()
    
    def perform_create(self, serializer):
        """Auto-set salon from request or user's salon"""
        salon_id = self.request.data.get('salon')
        if salon_id:
            serializer.save()
        else:
            return Response(
                {'detail': 'Salon is required'},
                status=status.HTTP_400_BAD_REQUEST
            )


class EventTypeViewSet(viewsets.ModelViewSet):
    """Event type management"""
    queryset = EventType.objects.all()
    serializer_class = EventTypeSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Salon owners see their event types, admins see all
        if self.request.user.is_staff:
            return EventType.objects.all()
        
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return EventType.objects.filter(salon_plan__salon__owner=salon_owner)
        except:
            return EventType.objects.none()


class EventViewSet(viewsets.ModelViewSet):
    """Event management"""
    queryset = Event.objects.all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return EventDetailSerializer
        return EventSerializer
    
    def get_queryset(self):
        # Salon owners see their events, staff see their salon events, admins see all
        if self.request.user.is_staff:
            return Event.objects.all()
        
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return Event.objects.filter(salon__owner=salon_owner)
        except:
            # Staff members see events for their salon(s)
            from users.models import SalonStaffMember
            staff_salons = SalonStaffMember.objects.filter(user=self.request.user).values_list('salon', flat=True)
            return Event.objects.filter(salon__in=staff_salons)
    
    def perform_create(self, serializer):
        """Auto-set created_by to current user"""
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        """Start event (change status to ongoing)"""
        event = self.get_object()
        event.status = 'ongoing'
        event.save()
        serializer = self.get_serializer(event)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def end(self, request, pk=None):
        """End event (change status to completed)"""
        event = self.get_object()
        event.status = 'completed'
        event.save()
        serializer = self.get_serializer(event)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel event"""
        event = self.get_object()
        event.status = 'cancelled'
        event.save()
        serializer = self.get_serializer(event)
        return Response(serializer.data)


class EventHostViewSet(viewsets.ModelViewSet):
    """Event host management"""
    queryset = EventHost.objects.all()
    serializer_class = EventHostSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Salon owners see hosts for their events, admins see all
        if self.request.user.is_staff:
            return EventHost.objects.all()
        
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return EventHost.objects.filter(event__salon__owner=salon_owner)
        except:
            # Users see their own event hosts
            return EventHost.objects.filter(user=self.request.user)


class EventInvitationViewSet(viewsets.ModelViewSet):
    """Event invitation management"""
    queryset = EventInvitation.objects.all()
    serializer_class = EventInvitationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Salon owners see invitations for their events, admins see all
        if self.request.user.is_staff:
            return EventInvitation.objects.all()
        
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return EventInvitation.objects.filter(event__salon__owner=salon_owner)
        except:
            return EventInvitation.objects.none()
    
    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        """Accept invitation (RSVP Yes)"""
        invitation = self.get_object()
        invitation.rsvp_status = 'accepted'
        invitation.responded_at = timezone.now()
        invitation.save()
        serializer = self.get_serializer(invitation)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def decline(self, request, pk=None):
        """Decline invitation (RSVP No)"""
        invitation = self.get_object()
        invitation.rsvp_status = 'declined'
        invitation.responded_at = timezone.now()
        invitation.save()
        serializer = self.get_serializer(invitation)
        return Response(serializer.data)
