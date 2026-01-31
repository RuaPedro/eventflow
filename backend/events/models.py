from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from django.core.exceptions import ValidationError
from django.contrib.auth.hashers import make_password
import secrets

# Import from users app
from users.models import Salon, SalonStaffMember, UserProfile


class Appointment(models.Model):
    """Salon appointment requests from clients for event consultations.
    Clients can request virtual chat or in-person appointments.
    Salon staff can review, confirm, and manage these appointments.
    Upon confirmation, a User account is automatically created for the client.
    Salon can create appointments for new clients."""
    
    APPOINTMENT_TYPE_CHOICES = [
        ('virtual_chat', 'Virtual Chat'),
        ('in_person', 'In-Person'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending - Awaiting Staff Review'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('no_show', 'No Show'),
        ('rejected', 'Rejected'),
    ]

    # Associated salon
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name='appointments')
    
    # Client info (before User is created)
    username = models.CharField(max_length=150, unique=True)
    client_email = models.EmailField(unique=True, help_text="Client email for communication")
    password = models.CharField(max_length=128)
    client_first_name = models.CharField(max_length=100)
    client_last_name = models.CharField(max_length=100)
    client_phone = models.CharField(max_length=20, blank=True)
    
    # Link to User (created on confirmation)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='appointments')
    
    # Appointment details
    appointment_type = models.CharField(max_length=20, choices=APPOINTMENT_TYPE_CHOICES, default='virtual_chat')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    
    # Staff assignment
    assigned_staff = models.ForeignKey(SalonStaffMember, on_delete=models.SET_NULL, null=True, blank=True, related_name='appointments')
    
    # Notes
    client_notes = models.TextField(blank=True, help_text="Client's special requests or preferences")
    admin_notes = models.TextField(blank=True, help_text="Internal notes from salon staff (e.g., chat summary)")
    
    # Virtual chat info
    chat_link = models.URLField(blank=True, help_text="Video chat link for virtual appointments")
    chat_conducted = models.BooleanField(default=False, help_text="Has virtual chat been completed?")
    chat_completed_at = models.DateTimeField(null=True, blank=True)
    
    # Timestamps
    confirmed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Appointment'
        verbose_name_plural = 'Appointments'
        ordering = ['start_time']
        indexes = [
            models.Index(fields=['salon', 'status']),
            models.Index(fields=['status', 'appointment_type']),
        ]
    
    def __str__(self):
        return f"Appointment for {self.client_first_name} {self.client_last_name} on {self.start_time.strftime('%Y-%m-%d %H:%M')}"
    
    def clean(self):
        if self.end_time <= self.start_time:
            raise ValidationError("End time must be after start time")
    
    def create_user(self):
        """Create a User account from appointment client info"""
        if self.user:
            return self.user  # User already exists
        
        # Create User account with stored username
        user = User.objects.create_user(
            username=self.username,  # Use pre-generated username
            email=self.client_email,
            first_name=self.client_first_name,
            last_name=self.client_last_name,
            password=self.password,
            is_staff=False,
            is_active=True
        )
        
        # Create UserProfile with 'client' rank
        UserProfile.objects.get_or_create(
            user=user,
            defaults={'rank': 'client'}
        )
        
        self.user = user
        return user
    
    def save(self, *args, **kwargs):
        """Generate username and auto-create User when status changes to 'confirmed'"""
        # Generate username if not set
        if not self.username:
            username_base = self.client_email.split('@')[0]
            username = username_base
            counter = 1
            
            # Ensure unique username
            while User.objects.filter(username=username).exists() or Appointment.objects.filter(username=username).exclude(pk=self.pk).exists():
                username = f"{username_base}{counter}"
                counter += 1
            
            self.username = username
        
        # Check if status changed to 'confirmed'
        if self.pk:  # Only if updating existing appointment
            try:
                old_appointment = Appointment.objects.get(pk=self.pk)
                if old_appointment.status != 'confirmed' and self.status == 'confirmed':
                    # Status changing to confirmed - create user
                    self.create_user()
                    self.confirmed_at = timezone.now()
            except Appointment.DoesNotExist:
                pass
        else:
            # New appointment
            if self.status == 'confirmed':
                self.create_user()
                self.confirmed_at = timezone.now()
        
        super().save(*args, **kwargs)
    
class SalonPlan(models.Model):
    """Salon plans for hosting events (e.g., Basic, Premium, VIP)
    Salon owners can define different plans with pricing and features
    """
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name='plans')
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Salon Plan'
        verbose_name_plural = 'Salon Plans'
        unique_together = ('salon', 'name')
    
    def __str__(self):
        return f"{self.name} - {self.salon.name}"


class EventType(models.Model):
    """Types of events that a salon can host (e.g., Quinceañera, Fiesta de Niños, Boda)
    EventType is defined per SalonPlan, ensuring proper pricing structure.
    Accessing the salon via event_type.salon property."""
    salon_plan = models.ForeignKey(SalonPlan, on_delete=models.CASCADE, related_name='event_types')
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        verbose_name = 'Event Type'
        verbose_name_plural = 'Event Types'
        unique_together = ('salon_plan', 'name')
    
    def __str__(self):
        return f"{self.name} - {self.salon_plan.salon.name}"
    
    @property
    def salon(self):
        """Get salon from associated plan"""
        return self.salon_plan.salon


class Event(models.Model):
    """Events hosted at a salon"""
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('ongoing', 'Ongoing'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name='events')
    salon_plan = models.ForeignKey(SalonPlan, on_delete=models.SET_NULL, null=True, blank=True, related_name='events')
    event_type = models.ForeignKey(EventType, on_delete=models.SET_NULL, null=True, blank=True, related_name='events')
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    start_date = models.DateField()
    start_time = models.TimeField()
    end_date = models.DateField()
    end_time = models.TimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    max_participants = models.IntegerField(default=100)
    current_participants = models.IntegerField(default=0) # of confirmed participants signals will be updating this on event reseption
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_events')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Event'
        verbose_name_plural = 'Events'
        indexes = [
            models.Index(fields=['salon', 'status']),
            models.Index(fields=['salon', 'start_date']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.start_date}"
    
    def clean(self):
        """Validate that event_type and salon_plan belong to the same salon"""
        if self.event_type and self.event_type.salon_plan.salon != self.salon:
            raise ValidationError("EventType must belong to the same Salon as the Event")
        
        if self.salon_plan and self.salon_plan.salon != self.salon:
            raise ValidationError("SalonPlan must belong to the same Salon as the Event")
        
        if self.end_date < self.start_date:
            raise ValidationError("End date must be after start date")
        if self.end_date == self.start_date and self.end_time <= self.start_time:
            raise ValidationError("End time must be after start time")

        
class EventHost(models.Model):
    """
    Event Host client users registered to a salon.
    Salon staff can create EventHost users upon confirming appointments.
    Before creating an EventHost, ensure create the corresponding User and UserProfile.
    Event hosts are temporary users they will be deleted after their event is over.
    
    User Requirements:
    - User.is_staff = False (NOT your team)
    - User.is_active = True (active user)
    - User.is_superuser = False (not app admin)
    - UserProfile.rank = 'client'
    """
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='event_hosts')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='event_hosts')
    registered_date = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True, help_text="Internal notes about the client")
    is_active = models.BooleanField(default=True)
    
    class Meta:
        verbose_name = 'Event Host'
        verbose_name_plural = 'Event Hosts'
        unique_together = ['event', 'user']
    
    def __str__(self):
        salon_name = self.event.salon.name if self.event.salon else "Unknown Salon"
        return f"Event Host: {self.user.get_full_name()} ({salon_name})"

class EventInvitation(models.Model):
    """Participants invited to an event""" 
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='invitations')
    access_code = models.CharField(max_length=50, unique=True)
    email = models.EmailField()
    participants = models.IntegerField(default=1)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    rsvp_status = models.CharField(
        max_length=20, 
        choices=[
            ('pending', 'Pending'), 
            ('accepted', 'Accepted'), 
            ('declined', 'Declined')
        ], 
        default='pending'
    )
    invited_at = models.DateTimeField(auto_now_add=True)
    responded_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True)
    
    class Meta:
        verbose_name = 'Event Invitation Participant'
        verbose_name_plural = 'Event Invitation Participants'
        unique_together = ('event', 'email')
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.event.title} ({self.get_rsvp_status_display()})"
