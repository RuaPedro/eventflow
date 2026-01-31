from django.db import models
from django.conf import settings
from django.contrib.auth.models import User, Permission
from django.utils.translation import gettext_lazy as _
from django.utils import timezone
from datetime import timedelta, date, datetime


class UserProfile(models.Model):
    """
    Extended user profile defining user rank/role in the system.
    
    Django User Hierarchy:
    - is_superuser=True, is_staff=True → (app administrator)
    - is_staff=True → (platform support/developers)
    - is_staff=False, is_active=True → SALON BUSINESS USERS (using custom rank)
    
    Custom Rank Hierarchy (for active users who are NOT platform staff):
    - 'salon_owner' → Salon business owner (manages events, staff, clients)
    - 'salon_staff' → Salon employee (stylist, receptionist, etc.) - can manage appointments
    - 'client' → Client registered to a salon (books appointments)
    """
    RANK_CHOICES = [
        ('salon_owner', 'Salon Owner'),
        ('salon_staff', 'Salon Staff Member'),
        ('client', 'Client'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    rank = models.CharField(max_length=20, choices=RANK_CHOICES, default='client')
    phone = models.CharField(max_length=20, blank=True)
    timezone = models.CharField(max_length=64, default=settings.TIME_ZONE)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'
    
    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} - {self.get_rank_display()}"


class SalonOwner(models.Model):
    """
    Salon owner profile linked to an active user.
    
    User Requirements:
    - User.is_staff = False (NOT your team)
    - User.is_active = True (active user)
    - User.is_superuser = False (not app admin)
    - UserProfile.rank = 'salon_owner'

    A salon owner manages their salon(s) and can hire staff members under a salon.
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='salon_owner')
    business_name = models.CharField(max_length=255)
    business_description = models.TextField(blank=True)
    website = models.URLField(blank=True)
    is_active = models.BooleanField(default=False, help_text="Can the salon owner access the system?")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Salon Owner'
        verbose_name_plural = 'Salon Owners'
    
    def __str__(self):
        return f"{self.business_name} - {self.user.get_full_name()}"
    
    def save(self, *args, **kwargs):
        """Keep the linked user aligned with the owner's approval status."""
        self.user.is_staff = False
        self.user.is_superuser = False
        # Keep the Django user inactive until the owner is approved
        self.user.is_active = bool(self.is_active)
        self.user.save()
        
        # Update or create UserProfile with salon_owner rank
        UserProfile.objects.update_or_create(
            user=self.user,
            defaults={'rank': 'salon_owner'}
        )
        super().save(*args, **kwargs)

    def can_create_salon(self):
        """Check if salon owner can create another salon based on subscription"""
        if not self.subscriptions.filter(is_active=True).exists():
            return False
        active_sub = self.subscriptions.filter(is_active=True).first()
        salon_count = self.salons.count()
        return salon_count < active_sub.max_salons

class Salon(models.Model):
    """Salon information and details"""
    owner = models.ForeignKey(SalonOwner, on_delete=models.CASCADE, related_name='salons')
    name = models.CharField(max_length=255)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    country = models.CharField(max_length=100)
    phone = models.CharField(max_length=20)
    email = models.EmailField()
    max_participants = models.IntegerField(default=100)
    opening_time = models.TimeField()
    closing_time = models.TimeField()
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Salon'
        verbose_name_plural = 'Salons'
    
    def __str__(self):
        return f"{self.name} - {self.city}"


class SalonStaffMember(models.Model):
    """
    Staff members working AT a salon.
    
    These are salon employees (stylists, receptionists, managers, etc.)
    They are active users with app access to manage appointments and clients.
    
    User Requirements:
    - User.is_staff = False (NOT your platform team)
    - User.is_active = True (active user)
    - User.is_superuser = False (not app admin)
    - UserProfile.rank = 'salon_staff'
    
    Each staff member can:
    - View appointments (based on permissions)
    - Conduct virtual chats with clients
    - Create ClientUser after reviewing appointment
    - Manage events and services (based on permissions)
    
    Their permissions are managed via StaffPermission model.
    """
    POSITION_CHOICES = [
        ('manager', 'Manager'),
        ('stylist', 'Stylist'),
        ('receptionist', 'Receptionist'),
        ('assistant', 'Assistant'),
    ]
    
    salon_owner = models.ForeignKey(SalonOwner, on_delete=models.CASCADE, related_name='staff_members')
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name='staff_members')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='staff_positions')
    position = models.CharField(max_length=20, choices=POSITION_CHOICES)
    hire_date = models.DateField()
    is_active = models.BooleanField(default=True)
    
    class Meta:
        verbose_name = 'Salon Staff Member'
        verbose_name_plural = 'Salon Staff Members'
        unique_together = ['salon', 'user']
    
    def __str__(self):
        return f"{self.user.get_full_name()} - {self.get_position_display()} at {self.salon_owner.business_name}"
    
    def save(self, *args, **kwargs):
        """Ensure the linked user is an active user (not staff)"""
        self.user.is_staff = False
        self.user.is_active = True
        self.user.is_superuser = False
        self.user.save()
        
        # Update or create UserProfile with salon_staff rank
        UserProfile.objects.update_or_create(
            user=self.user,
            defaults={'rank': 'salon_staff'}
        )
        super().save(*args, **kwargs)


class Subscription(models.Model):
    """Tracks salon subscription/license"""
    BILLING_CHOICES = [
        ('monthly', 'Monthly'),
        ('yearly', 'Yearly'),
    ]

    # plan pricing is managed by SubscriptionPlan
    plan = models.ForeignKey('SubscriptionPlan', on_delete=models.PROTECT, related_name='subscriptions')
    salon_owner = models.ForeignKey(SalonOwner, on_delete=models.CASCADE, related_name='subscriptions')
    billing_cycle = models.CharField(max_length=20, choices=BILLING_CHOICES)
    max_salons = models.IntegerField(default=1)  # How many salons can they create
    amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        help_text="Subscription amount based on plan and billing cycle"
        ) 
    is_active = models.BooleanField(default=True)
    start_date = models.DateField(default=timezone.localdate)
    end_date = models.DateField()  # License expiration
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Subscription'
        verbose_name_plural = 'Subscriptions'

    def __str__(self):
        return f"{self.salon_owner.business_name} - {self.plan.name} ({self.get_billing_cycle_display()})"
    
    def save(self, *args, **kwargs):
        """Auto calculate amount and end_date based on plan and billing cycle"""
        if isinstance(self.start_date, datetime):
            self.start_date = self.start_date.date()
        if self.plan_id:
            self.max_salons = self.plan.max_salons
            if self.billing_cycle == 'monthly':
                self.amount = self.plan.monthly_price
            elif self.billing_cycle == 'yearly':
                self.amount = self.plan.yearly_price

            start = self.start_date if isinstance(self.start_date, date) else timezone.now().date()

            if self.billing_cycle =='monthly':
                self.end_date = start + timedelta(days=30)
            elif self.billing_cycle == 'yearly':
                self.end_date = start + timedelta(days=365)
        super().save(*args, **kwargs)

    def upgrade_plan(self, new_plan, new_billing_cycle):
        """Upgrade or change the subscription plan"""
        self.plan = new_plan
        self.billing_cycle = new_billing_cycle
        # New start date is the day after the current end date
        self.start_date = self.end_date + timedelta(days=1)
        self.end_date = None
        self.save()


class SubscriptionPlan(models.Model):
    """Admin-managed subscription plans."""
    code = models.SlugField(max_length=40, unique=True)
    name = models.CharField(max_length=120)
    tagline = models.CharField(max_length=160, blank=True)
    description = models.TextField(blank=True)
    features = models.TextField(blank=True, help_text="One feature per line.")
    monthly_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    yearly_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    max_salons = models.IntegerField(default=1)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Subscription Plan'
        verbose_name_plural = 'Subscription Plans'
        ordering = ['display_order', 'name']

    def __str__(self):
        return f"{self.name} ({self.code})"

class SubscriptionPayment(models.Model):
    """
    Tracks payment attempts and results for subscriptions.
    
    Used to record:
    - Automated payments (API returns success/fail)
    - Manual payments (cash, transfer, etc. granted by admin)
    
    Workflow:
    1. Payment is initiated (automatic or manual)
    2. Status is recorded as 'pending' or 'processing'
    3. API returns result or admin approves manually
    4. Status updated to 'success' or 'failed'
    5. Subscription is activated/deactivated based on payment status
    """
    
    PAYMENT_METHOD_CHOICES = [
        ('card', 'Credit/Debit Card'),
        ('cash', 'Cash'),
        ('transfer', 'Bank Transfer'),
        ('check', 'Check'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('success', 'Success'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]
    
    subscription = models.ForeignKey(Subscription, on_delete=models.CASCADE, related_name='payments')
    salon_owner = models.ForeignKey(SalonOwner, on_delete=models.CASCADE, related_name='subscription_payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2, help_text="Payment amount")
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # For automated payments (card, online)
    transaction_id = models.CharField(
        max_length=255, blank=True, 
        null=True, 
        unique=True, 
        help_text="External transaction ID from payment gateway"
    )
    
    # For manual/offline payments (cash, transfer)
    reference_number = models.CharField(
        max_length=255, 
        blank=True, 
        null=True,
    )
    
    # Approval tracking
    approved_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, 
        null=True, blank=True,
        related_name='approved_subscription_payments',
        help_text="Staff member who approved/verified the payment"
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Subscription Payment'
        verbose_name_plural = 'Subscription Payments'
        indexes = [
            models.Index(fields=['subscription', '-created_at']),
            models.Index(fields=['salon_owner', '-created_at']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.salon_owner.business_name} - {self.get_payment_method_display()} ({self.status})"
    
    def save(self, *args, **kwargs):
        """Auto-set approval timestamp when status changes to success"""
        if self.status == 'success' and not self.approved_at and self.approved_by:
            self.approved_at = timezone.now()
        super().save(*args, **kwargs)
