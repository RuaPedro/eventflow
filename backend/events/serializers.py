from rest_framework import serializers
from django.contrib.auth.models import User
from users.models import Salon, SalonStaffMember
from .models import (
    Appointment,
    SalonPlan,
    EventType,
    Event,
    EventHost,
    EventInvitation,
)


class UserSerializer(serializers.ModelSerializer):
    """Basic User serializer"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['id']


class SalonSerializer(serializers.ModelSerializer):
    """Salon serializer"""
    class Meta:
        model = Salon
        fields = ['id', 'name', 'city', 'phone', 'email']
        read_only_fields = ['id']


class SalonStaffMemberSerializer(serializers.ModelSerializer):
    """Salon staff member serializer"""
    user = UserSerializer(read_only=True)
    position_display = serializers.CharField(source='get_position_display', read_only=True)
    
    class Meta:
        model = SalonStaffMember
        fields = ['id', 'user', 'position', 'position_display', 'hire_date', 'is_active']
        read_only_fields = ['id']


class AppointmentSerializer(serializers.ModelSerializer):
    """Appointment serializer"""
    user = UserSerializer(read_only=True)
    assigned_staff = SalonStaffMemberSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    appointment_type_display = serializers.CharField(source='get_appointment_type_display', read_only=True)
    salon_name = serializers.CharField(source='salon.name', read_only=True)
    
    class Meta:
        model = Appointment
        fields = [
            'id', 'salon', 'username', 'client_email', 'client_first_name', 'client_last_name',
            'client_phone', 'user', 'appointment_type', 'appointment_type_display', 'status',
            'status_display', 'start_time', 'end_time', 'assigned_staff', 'client_notes',
            'admin_notes', 'chat_link', 'chat_conducted', 'chat_completed_at', 'confirmed_at',
            'created_at', 'updated_at', 'salon_name'
        ]
        read_only_fields = ['id', 'username', 'user', 'confirmed_at', 'created_at', 'updated_at']
        extra_kwargs = {
            'password': {'write_only': True}
        }


class AppointmentDetailSerializer(serializers.ModelSerializer):
    """Detailed appointment serializer with user creation"""
    user = UserSerializer(read_only=True)
    assigned_staff = SalonStaffMemberSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    appointment_type_display = serializers.CharField(source='get_appointment_type_display', read_only=True)
    salon_name = serializers.CharField(source='salon.name', read_only=True)
    
    class Meta:
        model = Appointment
        fields = [
            'id', 'salon', 'client_email', 'client_first_name', 'client_last_name',
            'client_phone', 'user', 'appointment_type', 'appointment_type_display', 'status',
            'status_display', 'start_time', 'end_time', 'assigned_staff', 'client_notes',
            'admin_notes', 'chat_link', 'chat_conducted', 'chat_completed_at', 'confirmed_at',
            'created_at', 'updated_at', 'salon_name'
        ]
        read_only_fields = ['id', 'user', 'confirmed_at', 'created_at', 'updated_at']


class SalonPlanSerializer(serializers.ModelSerializer):
    """Salon plan serializer"""
    class Meta:
        model = SalonPlan
        fields = ['id', 'salon', 'name', 'description', 'price', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class EventTypeSerializer(serializers.ModelSerializer):
    """Event type serializer"""
    salon_plan_name = serializers.CharField(source='salon_plan.name', read_only=True)
    salon_name = serializers.CharField(source='salon.name', read_only=True)
    
    class Meta:
        model = EventType
        fields = ['id', 'salon_plan', 'salon_plan_name', 'salon_name', 'name', 'description', 'is_active']
        read_only_fields = ['id']


class EventSerializer(serializers.ModelSerializer):
    """Event serializer"""
    salon_name = serializers.CharField(source='salon.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    created_by_user = UserSerializer(source='created_by', read_only=True)
    
    class Meta:
        model = Event
        fields = [
            'id', 'salon', 'salon_name', 'salon_plan', 'event_type', 'title', 'description',
            'start_date', 'start_time', 'end_date', 'end_time', 'status', 'status_display',
            'max_participants', 'current_participants', 'created_by', 'created_by_user',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class EventDetailSerializer(serializers.ModelSerializer):
    """Detailed event serializer with nested relations"""
    salon = SalonSerializer(read_only=True)
    event_type = EventTypeSerializer(read_only=True)
    salon_plan = SalonPlanSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    created_by_user = UserSerializer(source='created_by', read_only=True)
    hosts_count = serializers.SerializerMethodField()
    invitations_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'salon', 'salon_plan', 'event_type', 'title', 'description',
            'start_date', 'start_time', 'end_date', 'end_time', 'status', 'status_display',
            'max_participants', 'current_participants', 'created_by', 'created_by_user',
            'hosts_count', 'invitations_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_hosts_count(self, obj):
        return obj.event_hosts.count()
    
    def get_invitations_count(self, obj):
        return obj.invitations.count()


class EventHostSerializer(serializers.ModelSerializer):
    """Event host serializer"""
    user = UserSerializer(read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    
    class Meta:
        model = EventHost
        fields = ['id', 'event', 'event_title', 'user', 'registered_date', 'notes', 'is_active']
        read_only_fields = ['id', 'registered_date']


class EventInvitationSerializer(serializers.ModelSerializer):
    """Event invitation serializer"""
    event_title = serializers.CharField(source='event.title', read_only=True)
    rsvp_status_display = serializers.CharField(source='get_rsvp_status_display', read_only=True)
    
    class Meta:
        model = EventInvitation
        fields = [
            'id', 'event', 'event_title', 'access_code', 'email', 'participants',
            'first_name', 'last_name', 'rsvp_status', 'rsvp_status_display',
            'invited_at', 'responded_at', 'notes'
        ]
        read_only_fields = ['id', 'access_code', 'invited_at']
