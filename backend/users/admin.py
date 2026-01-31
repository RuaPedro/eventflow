from django.contrib import admin
from .models import (
    UserProfile,
    SalonOwner,
    Salon,
    SalonStaffMember,
    SubscriptionPlan,
    Subscription,
    SubscriptionPayment,
)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "rank", "phone", "is_verified", "created_at")
    list_filter = ("rank", "is_verified", "created_at")
    search_fields = ("user__username", "user__email", "phone")
    readonly_fields = ("created_at", "updated_at")


@admin.register(SalonOwner)
class SalonOwnerAdmin(admin.ModelAdmin):
    list_display = ("business_name", "user", "is_active", "created_at")
    list_filter = ("is_active", "created_at")
    search_fields = ("business_name", "user__email", "user__username")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        ("User Information", {'fields': ('user',)}),
        ("Business Information", {'fields': ('business_name', 'business_description', 'website')}),
        ("Status", {'fields': ('is_active',)}),
        ("Timestamps", {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(Salon)
class SalonAdmin(admin.ModelAdmin):
    list_display = ("name", "owner", "city", "phone", "created_at")
    list_filter = ("city", "country", "created_at")
    search_fields = ("name", "owner__business_name", "email")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        ("Salon Information", {'fields': ('owner', 'name', 'description')}),
        ("Contact", {'fields': ('phone', 'email')}),
        ("Address", {'fields': ('address', 'city', 'state', 'postal_code', 'country')}),
        ("Operations", {'fields': ('opening_time', 'closing_time', 'max_participants')}),
        ("Timestamps", {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(SalonStaffMember)
class SalonStaffMemberAdmin(admin.ModelAdmin):
    list_display = ("user", "salon", "position", "hire_date", "is_active")
    list_filter = ("position", "is_active", "hire_date")
    search_fields = ("user__email", "user__username", "salon__name")
    readonly_fields = ()
    fieldsets = (
        ("Employee Information", {'fields': ('user', 'position')}),
        ("Salon Assignment", {'fields': ('salon_owner', 'salon')}),
        ("Employment", {'fields': ('hire_date', 'is_active')}),
    )


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ("salon_owner", "plan", "billing_cycle", "is_active", "start_date", "end_date")
    list_filter = ("plan", "billing_cycle", "is_active", "start_date")
    search_fields = ("salon_owner__business_name", "salon_owner__user__email")
    readonly_fields = ("amount", "end_date", "created_at", "updated_at")
    fieldsets = (
        ("Subscription Information", {'fields': ('salon_owner', 'plan', 'billing_cycle')}),
        ("Plan Details", {'fields': ('max_salons', 'amount', 'is_active')}),
        ("Dates", {'fields': ('start_date', 'end_date')}),
        ("Timestamps", {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "monthly_price", "yearly_price", "max_salons", "is_active", "display_order")
    list_filter = ("is_active",)
    search_fields = ("name", "code")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        ("Plan Info", {'fields': ('name', 'code', 'tagline', 'description', 'features')}),
        ("Pricing", {'fields': ('monthly_price', 'yearly_price', 'max_salons')}),
        ("Display", {'fields': ('display_order', 'is_active')}),
        ("Timestamps", {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(SubscriptionPayment)
class SubscriptionPaymentAdmin(admin.ModelAdmin):
    list_display = ("salon_owner", "amount", "payment_method", "status", "created_at")
    list_filter = ("status", "payment_method", "created_at")
    search_fields = ("salon_owner__business_name", "transaction_id", "reference_number")
    readonly_fields = ("approved_at", "created_at", "updated_at")
    fieldsets = (
        ("Payment Information", {'fields': ('subscription', 'salon_owner', 'amount')}),
        ("Payment Method", {'fields': ('payment_method', 'transaction_id', 'reference_number')}),
        ("Status", {'fields': ('status', 'approved_by', 'approved_at')}),
        ("Timestamps", {'fields': ('created_at', 'updated_at')}),
    )
